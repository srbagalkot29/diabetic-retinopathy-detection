import { useState, useCallback, useRef } from 'react'
import ImageUploader from '../components/ImageUploader.jsx'
import ResultPanel   from '../components/ResultPanel.jsx'
import HistoryTable  from '../components/HistoryTable.jsx'
import Disclaimer    from '../components/Disclaimer.jsx'
import { usePrediction } from '../hooks/usePrediction.js'
import { useBackendHealth } from '../hooks/useBackendHealth.js'
import { Loader2, ScanLine, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { API_BASE_URL } from '../config.js'

function BackendBanner({ status, info }) {
  if (status === 'healthy') return (
    <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
      Backend online · Model ready · Input: {info?.input_size?.join('×')} px · {info?.classes?.length} classes
    </div>
  )
  if (status === 'model_loading') return (
    <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
      <Clock className="w-4 h-4 flex-shrink-0 animate-pulse" />
      Backend online — model is still loading. Please wait a moment before submitting…
    </div>
  )
  if (status === 'error') return (
    <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
      <AlertTriangle className="w-4 h-4 flex-shrink-0" />
      Backend unreachable at <code className="ml-1 font-mono">{API_BASE_URL || '(VITE_API_URL not set)'}</code>
    </div>
  )
  return (
    <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
      <Loader2 className="w-4 h-4 animate-spin" /> Connecting to backend…
    </div>
  )
}

export default function DetectionPage() {
  const [file,       setFile]       = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [history,    setHistory]    = useState([])
  const { status: healthStatus, info: healthInfo } = useBackendHealth()
  const { status, result, error, reportId, timestampUtc, run, reset } = usePrediction()
  const previewRef = useRef(null)

  const handleFile = useCallback((f) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    if (!f) {
      setFile(null); setPreviewUrl(null); previewRef.current = null
      reset()
      return
    }
    const url = URL.createObjectURL(f)
    previewRef.current = url
    setFile(f)
    setPreviewUrl(url)
    reset()
  }, [reset])

  const handleAnalyze = async () => {
    if (!file) return
    try {
      const { data, reportId: rid, timestampUtc: ts } = await run(file, true)
      setHistory(h => [{
        reportId: rid,
        ts,
        filename: file.name,
        grade:    data.predicted_grade,
        label:    data.predicted_label,
        confidence: `${(data.confidence * 100).toFixed(1)}%`,
      }, ...h])
    } catch (_) {}
  }

  const handleReset = () => { handleFile(null) }
  const clearHistory = () => setHistory([])

  const canAnalyze = !!file && status !== 'loading' && healthStatus !== 'error'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Detection Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload a retinal fundus photograph to grade DR severity using EfficientNetB0 AI.
        </p>
      </div>

      <div className="mb-5">
        <Disclaimer compact />
      </div>

      <div className="mb-5">
        <BackendBanner status={healthStatus} info={healthInfo} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Left: Upload + controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">1</span>
            <h2 className="text-sm font-semibold text-slate-700">Upload Retinal Fundus Image</h2>
          </div>

          <ImageUploader onFile={handleFile} file={file} previewUrl={previewUrl} />

          {error && (
            <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!canAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 bg-teal-700 text-white text-sm font-semibold py-3 px-4 rounded-xl hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95"
          >
            {status === 'loading'
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Analysing…</>
              : <><ScanLine className="w-4 h-4" /> Run DR Screening Analysis</>
            }
          </button>

          {status === 'loading' && (
            <div className="text-xs text-slate-500 text-center animate-pulse">
              Running EfficientNetB0 inference + Grad-CAM — this may take 10–30 s…
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-6 h-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">2</span>
            <h2 className="text-sm font-semibold text-slate-700">Screening Results</h2>
          </div>

          {!result && status !== 'loading' && (
            <div className="text-center py-16 text-slate-400">
              <ScanLine className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Results, probabilities, Grad-CAM and PDF export will appear here.</p>
            </div>
          )}

          {status === 'loading' && (
            <div className="text-center py-16">
              <Loader2 className="w-10 h-10 mx-auto mb-3 text-teal-600 animate-spin" />
              <p className="text-sm text-slate-500">Running AI inference…</p>
            </div>
          )}

          {result && (
            <ResultPanel
              result={result}
              reportId={reportId}
              timestampUtc={timestampUtc}
              file={file}
              previewUrl={previewUrl}
              onReset={handleReset}
            />
          )}
        </div>
      </div>

      <HistoryTable history={history} onClear={clearHistory} />
    </div>
  )
}
