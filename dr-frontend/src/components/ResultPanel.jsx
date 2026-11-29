import { DR_CLASSES } from '../config.js'
import ProbabilityChart from './ProbabilityChart.jsx'
import GradCamViewer from './GradCamViewer.jsx'
import { FileDown, RotateCcw, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { downloadPDF } from '../hooks/usePrediction.js'

export default function ResultPanel({ result, reportId, timestampUtc, file, previewUrl, onReset }) {
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfError,   setPdfError]   = useState('')

  if (!result) return null

  const grade = result.predicted_grade
  const meta  = DR_CLASSES[grade] ?? DR_CLASSES[0]
  const conf  = (result.confidence * 100).toFixed(2)

  const handlePDF = async () => {
    setPdfLoading(true)
    setPdfError('')
    try {
      await downloadPDF(file, reportId, timestampUtc)
    } catch (e) {
      setPdfError(`PDF generation failed: ${e.message}`)
    } finally {
      setPdfLoading(false)
    }
  }

  return (
    <div className="animate-slide-up space-y-5">
      {/* Grade banner */}
      <div
        className="rounded-xl border-2 p-4"
        style={{ background: meta.bg, borderColor: meta.border }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold"
              style={{ background: meta.color, color: '#fff' }}
            >
              Grade {grade} — {result.predicted_label}
            </span>
            <p className="mt-2 text-sm font-medium" style={{ color: meta.color }}>
              {result.clinical_meaning}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs text-slate-500">Report ID</p>
            <p className="text-xs font-mono font-semibold text-slate-700">{reportId}</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="bg-white/70 rounded-lg px-3 py-2">
            <p className="text-xs text-slate-500">Confidence</p>
            <p className="text-lg font-bold" style={{ color: meta.color }}>{conf}%</p>
          </div>
          <div className="bg-white/70 rounded-lg px-3 py-2">
            <p className="text-xs text-slate-500">Timestamp (UTC)</p>
            <p className="text-xs font-medium text-slate-700 leading-tight mt-0.5">{timestampUtc}</p>
          </div>
        </div>
      </div>

      {/* Probabilities */}
      {result.probabilities && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <ProbabilityChart probabilities={result.probabilities} />
        </div>
      )}

      {/* Grad-CAM */}
      {result.gradcam_base64 && (
        <GradCamViewer
          originalUrl={previewUrl}
          gradcamBase64={result.gradcam_base64}
        />
      )}

      {/* PDF Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handlePDF}
          disabled={pdfLoading}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-teal-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl hover:bg-teal-800 disabled:opacity-60 transition active:scale-95"
        >
          {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
          {pdfLoading ? 'Generating PDF…' : 'Download PDF Report'}
        </button>
        <button
          onClick={onReset}
          className="flex-1 inline-flex items-center justify-center gap-2 border border-slate-300 text-slate-700 text-sm font-semibold py-2.5 px-4 rounded-xl hover:bg-slate-100 transition active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
          Analyze Another Image
        </button>
      </div>
      {pdfError && <p className="text-xs text-red-600">{pdfError}</p>}
    </div>
  )
}
