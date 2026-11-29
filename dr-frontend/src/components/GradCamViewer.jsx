export default function GradCamViewer({ originalUrl, gradcamBase64 }) {
  if (!gradcamBase64) return null
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <h4 className="text-sm font-semibold text-slate-700 mb-1">Grad-CAM Attention Visualization</h4>
      <p className="text-xs text-slate-500 mb-3">
        The heatmap highlights retinal regions that most influenced the EfficientNetB0 prediction.
        Warmer colours (red/yellow) indicate higher model attention.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-slate-500 font-medium mb-1.5">Original Fundus</p>
          <img
            src={originalUrl}
            alt="Original fundus image"
            className="w-full rounded-lg border border-slate-200 object-contain bg-black max-h-52"
          />
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium mb-1.5">Grad-CAM Overlay</p>
          <img
            src={`data:image/png;base64,${gradcamBase64}`}
            alt="Grad-CAM heatmap overlay"
            className="w-full rounded-lg border border-slate-200 object-contain bg-black max-h-52"
          />
        </div>
      </div>
    </div>
  )
}
