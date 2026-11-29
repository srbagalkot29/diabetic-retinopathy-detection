import { Trash2 } from 'lucide-react'
import { DR_CLASSES } from '../config.js'

export default function HistoryTable({ history, onClear }) {
  if (!history.length) return null
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-slate-800">Session History</h3>
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 px-3 py-1.5 rounded-lg transition"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear History
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-xs">
          <thead className="bg-slate-50">
            <tr>
              {['Report ID', 'Timestamp (UTC)', 'Image', 'Grade', 'Severity', 'Confidence'].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-slate-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((row, i) => {
              const meta = DR_CLASSES[row.grade] ?? DR_CLASSES[0]
              return (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-slate-700">{row.reportId}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.ts}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{row.filename}</td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-bold"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      Grade {row.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">{row.label}</td>
                  <td className="px-4 py-3 text-slate-700">{row.confidence}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
