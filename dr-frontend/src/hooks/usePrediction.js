import { useState, useCallback } from 'react'
import { predict, generateReport } from '../api/client.js'

function makeReportId() {
  return 'DR-' + Math.random().toString(36).slice(2, 6).toUpperCase() +
                  Math.random().toString(36).slice(2, 6).toUpperCase()
}

export function usePrediction() {
  const [state, setState] = useState({
    status: 'idle',   // 'idle' | 'loading' | 'success' | 'error'
    result: null,
    error:  null,
    reportId: null,
    timestampUtc: null,
  })

  const run = useCallback(async (file, includeGradcam = false) => {
    const reportId     = makeReportId()
    const timestampUtc = new Date().toUTCString().replace(' GMT', ' UTC')
    setState({ status: 'loading', result: null, error: null, reportId, timestampUtc })
    try {
      const data = await predict(file, includeGradcam)
      setState({ status: 'success', result: data, error: null, reportId, timestampUtc })
      return { data, reportId, timestampUtc }
    } catch (err) {
      setState(s => ({ ...s, status: 'error', error: err.message }))
      throw err
    }
  }, [])

  const reset = useCallback(() =>
    setState({ status: 'idle', result: null, error: null, reportId: null, timestampUtc: null }),
  [])

  return { ...state, run, reset }
}

export async function downloadPDF(file, reportId, timestampUtc) {
  const blob = await generateReport(file, reportId, timestampUtc)
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `${reportId}_DR_Report.pdf`
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { URL.revokeObjectURL(url); a.remove() }, 1000)
}
