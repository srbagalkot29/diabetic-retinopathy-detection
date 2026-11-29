import { ExternalLink } from 'lucide-react'
import { MODEL_INFO, DR_CLASSES } from '../config.js'

function InfoRow({ label, value, mono = false, link }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-2.5 pr-4 text-xs font-semibold text-slate-500 whitespace-nowrap w-40">{label}</td>
      <td className="py-2.5 text-xs text-slate-800">
        {link
          ? <a href={link} target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline inline-flex items-center gap-1">{value}<ExternalLink className="w-3 h-3" /></a>
          : <span className={mono ? 'font-mono' : ''}>{value}</span>
        }
      </td>
    </tr>
  )
}

export default function ModelPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Model Information</h1>
        <p className="text-sm text-slate-500 mt-1">Details about the pretrained AI model used in this application.</p>
      </div>

      {/* Model card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Model Card Summary</h2>
        <table className="w-full">
          <tbody>
            <InfoRow label="Model ID"      value={MODEL_INFO.id}        link={MODEL_INFO.url} />
            <InfoRow label="Architecture"  value="EfficientNetB0 (Keras Application)" />
            <InfoRow label="Framework"     value={MODEL_INFO.framework} />
            <InfoRow label="Dataset"       value={MODEL_INFO.dataset} />
            <InfoRow label="Classes"       value="5 (No DR, Mild, Moderate, Severe, Proliferative)" />
            <InfoRow label="Input Shape"   value={MODEL_INFO.inputSize} mono />
            <InfoRow label="Preprocessing" value="RGB float32 in [0, 255]; internal Rescaling(÷255) + Normalization layers" />
            <InfoRow label="Output"        value="5-class softmax probability vector" />
            <InfoRow label="Val Accuracy"  value={`${MODEL_INFO.accuracy} · Macro F1: ${MODEL_INFO.macroF1} · Weighted F1: ${MODEL_INFO.weightedF1}`} />
            <InfoRow label="License"       value={MODEL_INFO.license} />
            <InfoRow label="Source"        value="Hugging Face Hub" link={MODEL_INFO.url} />
            <InfoRow label="File"          value="final_model.keras (~33 MB)" mono />
          </tbody>
        </table>
      </div>

      {/* Preprocessing pipeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Preprocessing Pipeline</h2>
        <ol className="space-y-3">
          {[
            'Uploaded image bytes are decoded in memory using Pillow.',
            'Image is converted to RGB (3-channel).',
            'Resized to 224 × 224 pixels using bilinear interpolation.',
            'Pixel values cast to float32 in range [0, 255] — the model\'s internal Keras Rescaling layer divides by 255 and applies per-channel Normalization.',
            'Array is expanded to shape (1, 224, 224, 3) for batch inference.',
          ].map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-700">
              <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i+1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      {/* Class descriptions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Output Classes</h2>
        <div className="space-y-3">
          {DR_CLASSES.map(c => (
            <div key={c.grade} className="flex gap-4 p-3 rounded-xl border" style={{ background: c.bg, borderColor: c.border }}>
              <span className="w-16 text-xs font-bold flex-shrink-0" style={{ color: c.color }}>Grade {c.grade}</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: c.color }}>{c.label}</p>
                <p className="text-xs text-slate-600 mt-0.5">{c.clinical}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Limitations */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
        <h2 className="text-base font-bold text-amber-800 mb-3">Known Limitations</h2>
        <ul className="space-y-2 text-sm text-amber-900">
          {[
            'Overall 72% accuracy on 550 held-out APTOS 2019 validation images; real-world performance may differ.',
            'Lower recall on minority severity classes (Mild, Severe, Proliferative) due to class imbalance.',
            'Confusion between adjacent severity grades (e.g., Moderate vs Severe).',
            'Trained exclusively on APTOS 2019 fundus photos; may underperform on images from different cameras or imaging conditions.',
            'Not trained on OCT, fluorescein angiography, or other imaging modalities.',
            'No regulatory approval; must not be used for clinical decision-making.',
          ].map((l, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-amber-500 mt-0.5">•</span> {l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
