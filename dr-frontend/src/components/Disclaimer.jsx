export default function Disclaimer({ compact = false }) {
  if (compact) {
    return (
      <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-500 rounded-lg px-4 py-3 text-xs text-red-800 leading-relaxed">
        <strong>⚠ Educational Use Only:</strong> This tool is for research &amp; education. The model is{' '}
        <strong>not</strong> clinically validated and must <strong>not</strong> be used for medical diagnosis.
        Always consult a qualified ophthalmologist.
      </div>
    )
  }
  return (
    <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-600 rounded-xl px-5 py-4 text-sm text-red-900 leading-relaxed">
      <p className="font-bold mb-1">⚠ Medical &amp; Educational Use Disclaimer</p>
      <p>
        This application is strictly for <strong>educational and research purposes</strong>.
        The underlying model (<code className="bg-red-100 px-1 rounded text-xs">Aldahmashi/DR-EfficientNetB0</code>)
        achieved 72% overall accuracy on 550 held-out APTOS 2019 validation images (Macro F1: 0.57).
        It is <strong>not</strong> a certified medical device and must <strong>not</strong> be used for
        clinical diagnosis or treatment decisions. Always consult a qualified ophthalmologist.
      </p>
    </div>
  )
}
