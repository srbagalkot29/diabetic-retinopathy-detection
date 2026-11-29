import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchHealth } from '../api/client.js'

const POLL_INTERVAL = 15_000 // re-check every 15 s

export function useBackendHealth() {
  const [status, setStatus] = useState('loading') // 'loading' | 'healthy' | 'model_loading' | 'error'
  const [info, setInfo]     = useState(null)
  const timerRef            = useRef(null)

  const check = useCallback(async () => {
    try {
      const data = await fetchHealth()
      setInfo(data)
      setStatus(data.model_loaded ? 'healthy' : 'model_loading')
      if (!data.model_loaded) {
        timerRef.current = setTimeout(check, 5_000)
      }
    } catch (err) {
      setStatus('error')
      setInfo(null)
      timerRef.current = setTimeout(check, POLL_INTERVAL)
    }
  }, [])

  useEffect(() => {
    check()
    return () => clearTimeout(timerRef.current)
  }, [check])

  return { status, info, refetch: check }
}
