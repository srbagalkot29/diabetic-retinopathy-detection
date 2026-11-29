import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

function Step({ num, title, body, sub }) {
  return (
    <div className="relative pl-12">
      <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-teal-700 text-white text-sm font-bold flex items-center justify-center">
        {num}
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-bold text-slate-800 mb-1">{title}</h3>
        <p className="text-xs text-slate-600 leading-relaxed mb-2">{body}</p>
        {sub && <ul className="space-y-1">{sub.map((s, i) => <li key={i} className="text-xs text-slate-500 flex gap-1.5"><span className="text-teal-600 mt-0.5">→</span>{s}</li>)}</ul>}
      </div>
    </div>
  )
}

export default function HowItWorksPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">How It Works</h1>
        <p className="text-sm text-slate-500 mt-1">A technical walkthrough of the AI screening pipeline.</p>
      </div>

      <section className="space-y-5">
        <h2 className="text-base font-bold text-slate-800">Analysis Pipeline</h2>
        <div className="space-y-4">
          <Step num={1} title="Upload Retinal Fundus Image"
            body="The user selects or drags a retinal fundus photograph (JPG, PNG, WEBP — max 10 MB). The image is validated in the browser before being sent."
            sub={['File type and size validation', 'Instant preview in the browser', 'Secure multipart/form-data upload']} />
          <Step num={2} title="FastAPI Receives and Validates the Request"
            body="The Python FastAPI backend receives the image bytes, validates the content-type, and checks the file size limit."
            sub={['Content-type enforcement (JPEG/PNG/WEBP only)', 'Max 10 MB enforced server-side', 'File decoded and validated with Pillow']} />
          <Step num={3} title="Image Preprocessing"
            body="The backend applies the exact preprocessing required by the EfficientNetB0 model card."
            sub={['Convert to RGB (3-channel)', 'Resize to 224 × 224 (bilinear)', 'Cast to float32 in [0, 255]; the model rescales internally']} />
          <Step num={4} title="EfficientNetB0 Inference"
            body="The pretrained Keras model is loaded at startup from Hugging Face Hub and cached in memory. Each request runs a single forward pass."
            sub={['5-class softmax output', 'Probabilities normalised (sum = 1.0)', 'Confidence = max class probability']} />
          <Step num={5} title="Grad-CAM Heatmap"
            body="Gradient-weighted Class Activation Mapping highlights the spatial regions of the 224×224 input that most influenced the prediction."
            sub={['Finds last 4D conv layer automatically', 'Computes gradients w.r.t. predicted class', 'Jet colormap overlay returned as base64 PNG']} />
          <Step num={6} title="Results Returned to Frontend"
            body="The backend returns a JSON response with the grade, label, clinical meaning, confidence, class probabilities, and Grad-CAM base64 image."
            sub={['Displayed in the Detection Dashboard', 'Session history table updated', 'PDF report generated on demand via /report endpoint']} />
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Technology Stack</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { cat: 'Frontend',    items: ['React 18', 'Vite 5', 'Tailwind CSS 3', 'React Router 6', 'Recharts', 'Lucide Icons'] },
            { cat: 'Backend',     items: ['Python 3.11', 'FastAPI', 'Uvicorn', 'TensorFlow 2.x', 'Keras 3', 'Pillow', 'NumPy'] },
            { cat: 'AI / ML',     items: ['EfficientNetB0 (Keras)', 'Hugging Face Hub', 'Grad-CAM', 'APTOS 2019 dataset'] },
            { cat: 'Deployment',  items: ['Netlify (frontend)', 'Render Docker (backend)', 'Hugging Face model download'] },
          ].map(g => (
            <div key={g.cat}>
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-wide mb-2">{g.cat}</p>
              <ul className="space-y-1">
                {g.items.map(i => <li key={i} className="text-xs text-slate-600 flex gap-1"><span className="text-teal-500">•</span>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link to="/detection" className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl hover:bg-teal-800 transition text-sm">
          Go to Detection Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
