import { API_BASE_URL } from '../config.js'

const DEFAULT_TIMEOUT = 90_000 // ms

function withTimeout(promise, ms = DEFAULT_TIMEOUT) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Request timed out after ${ms / 1000}s`)), ms)
    ),
  ])
}

export async function fetchHealth() {
  if (!API_BASE_URL) throw new Error('VITE_API_URL is not configured.')
  const res = await withTimeout(
    fetch(`${API_BASE_URL}/health`, { method: 'GET' }),
    8_000
  )
  if (!res.ok) throw new Error(`Health check failed: HTTP ${res.status}`)
  return res.json()
}

export async function predict(file, includeGradcam = false) {
  if (!API_BASE_URL) throw new Error('VITE_API_URL is not configured. Set VITE_API_URL in your Netlify environment variables.')
  const form = new FormData()
  form.append('file', file)
  const res = await withTimeout(
    fetch(`${API_BASE_URL}/predict?include_gradcam=${includeGradcam}`, {
      method: 'POST',
      body: form,
    }),
    DEFAULT_TIMEOUT
  )
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try {
      const json = await res.json()
      detail = json.detail || detail
    } catch (_) {}
    throw new Error(detail)
  }
  return res.json()
}

export async function generateReport(file, reportId, timestampUtc, includeGradcam = false) {
  if (!API_BASE_URL) throw new Error('VITE_API_URL is not configured.')
  const form = new FormData()
  form.append('file', file)
  const url = `${API_BASE_URL}/report?include_gradcam=${includeGradcam}&report_id=${encodeURIComponent(reportId)}&timestamp_utc=${encodeURIComponent(timestampUtc)}`
  const res = await withTimeout(
    fetch(url, { method: 'POST', body: form }),
    DEFAULT_TIMEOUT
  )
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try { const j = await res.json(); detail = j.detail || detail } catch (_) {}
    throw new Error(detail)
  }
  return res.blob()
}
