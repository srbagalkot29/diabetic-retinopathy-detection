import { Link } from 'react-router-dom'
import { ArrowRight, Eye, Brain, FileText, Shield, Zap, Activity } from 'lucide-react'
import Disclaimer from '../components/Disclaimer.jsx'
import { DR_CLASSES, MODEL_INFO } from '../config.js'

function FeatureCard({ icon: Icon, title, body }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
      <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-teal-700" />
      </div>
      <h3 className="text-sm font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{body}</p>
    </div>
  )
}

function StepCard({ num, title, body }) {
  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
        {num}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-800 mb-0.5">{title}</h3>
        <p className="text-xs text-slate-500 leading-relaxed">{body}</p>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">

      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto animate-fade-in">
        <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4 border border-teal-200">
          <Eye className="w-3.5 h-3.5" /> AI-Powered Retinal Analysis
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">
          Diabetic Retinopathy<br />
          <span className="text-teal-700">Detection &amp; Grading</span>
        </h1>
        <p className="text-slate-600 text-base leading-relaxed mb-6">
          An educational deep learning system that analyses retinal fundus photographs and
          classifies Diabetic Retinopathy severity into five clinical grades using a pretrained
          <strong> EfficientNetB0</strong> model fine-tuned on the APTOS 2019 dataset.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/detection"
            className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl hover:bg-teal-800 transition active:scale-95 text-sm"
          >
            Start Retinal Analysis <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/how-it-works"
            className="inline-flex items-center gap-2 border border-slate-300 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-100 transition text-sm"
          >
            How It Works
          </Link>
        </div>
      </section>

      {/* Disclaimer */}
      <div className="max-w-3xl mx-auto">
        <Disclaimer />
      </div>

      {/* What is DR */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-3">What is Diabetic Retinopathy?</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              Diabetic Retinopathy (DR) is a diabetes complication that affects the eyes.
              It is caused by damage to the blood vessels of the retina, the light-sensitive tissue
              at the back of the eye. DR is one of the leading causes of blindness worldwide.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Early detection is critical. AI-based screening can help identify at-risk patients
              faster, especially in regions with limited access to ophthalmologists. This tool
              demonstrates how deep learning can assist in automated preliminary screening.
            </p>
          </div>
          <div className="space-y-2">
            {DR_CLASSES.map(c => (
              <div
                key={c.grade}
                className="flex items-start gap-3 p-3 rounded-lg border"
                style={{ background: c.bg, borderColor: c.border }}
              >
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0 text-white"
                  style={{ background: c.color }}
                >
                  {c.grade}
                </span>
                <div>
                  <p className="text-xs font-semibold" style={{ color: c.color }}>{c.label}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{c.clinical}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-5 text-center">System Capabilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FeatureCard icon={Brain}    title="Real AI Inference" body="Uses Aldahmashi/DR-EfficientNetB0 (Keras/TF), a genuine model trained on APTOS 2019 retinal fundus images." />
          <FeatureCard icon={Eye}      title="5-Grade Classification" body="Classifies images from Grade 0 (No DR) to Grade 4 (Proliferative) with class probability scores." />
          <FeatureCard icon={Zap}      title="Grad-CAM Heatmaps" body="Gradient-weighted Class Activation Maps highlight the exact retinal regions driving each prediction." />
          <FeatureCard icon={FileText} title="PDF Reports" body="Download a professional clinical-style PDF report including predictions, probabilities, and Grad-CAM images." />
          <FeatureCard icon={Activity} title="Session History" body="All analyses in the current session are tracked with their report IDs, timestamps, and confidence scores." />
          <FeatureCard icon={Shield}   title="Privacy Conscious" body="No retinal images are stored permanently by the server. All processing happens in memory and is discarded." />
        </div>
      </section>

      {/* How it works steps */}
      <section className="bg-gradient-to-br from-teal-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white max-w-4xl mx-auto">
        <h2 className="text-xl font-bold mb-6">How the System Works</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {[
            { num: 1, title: 'Upload a Retinal Fundus Image', body: 'Select or drag-and-drop a JPG, PNG, or WEBP retinal fundus photograph (max 10 MB).' },
            { num: 2, title: 'Backend Preprocessing',         body: 'The image is resized to 224×224, converted to RGB float32 and sent to the FastAPI inference server.' },
            { num: 3, title: 'EfficientNetB0 Inference',      body: 'The pretrained Keras model runs forward inference and outputs a 5-class softmax probability vector.' },
            { num: 4, title: 'Grad-CAM & Report',             body: 'Grad-CAM highlights the attention regions. A clinical PDF report is generated for download.' },
          ].map(s => (
            <div key={s.num} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/30 border border-teal-400/50 text-teal-300 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                {s.num}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white mb-0.5">{s.title}</h3>
                <p className="text-xs text-teal-100/70 leading-relaxed">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link
            to="/detection"
            className="inline-flex items-center gap-2 bg-teal-500 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-teal-400 transition text-sm"
          >
            Try It Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Model stats */}
      <section className="max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-5 text-center">Model at a Glance</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Architecture',   value: 'EfficientNetB0' },
            { label: 'Dataset',        value: 'APTOS 2019' },
            { label: 'Val Accuracy',   value: MODEL_INFO.accuracy },
            { label: 'License',        value: MODEL_INFO.license },
          ].map(s => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">{s.label}</p>
              <p className="text-sm font-bold text-slate-900">{s.value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
