import { Link } from 'react-router-dom'
import { GraduationCap, Github, ExternalLink } from 'lucide-react'
import { MODEL_INFO } from '../config.js'

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">About This Project</h1>
        <p className="text-sm text-slate-500 mt-1">Background, motivation, and project details.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Project Background</h2>
            <p className="text-xs text-slate-500 mt-0.5">Major Software & AI Engineering Project</p>
          </div>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          This Diabetic Retinopathy Detection web application was developed as a major software and AI
          engineering project. It demonstrates how state-of-the-art deep learning can be applied to
          medical image classification, deployed as a production-grade web service accessible from
          any browser or device worldwide.
        </p>
        <p className="text-sm text-slate-700 leading-relaxed">
          The system integrates a genuine pretrained <strong>EfficientNetB0</strong> model from
          Hugging Face Hub, a full <strong>FastAPI</strong> inference backend, real
          <strong> Grad-CAM</strong> explanations, and professional <strong>PDF reports</strong> —
          all wrapped in a responsive React frontend deployed to Netlify.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-800">The Problem: Diabetic Retinopathy</h2>
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            Diabetic Retinopathy (DR) is the leading cause of blindness among working-age adults.
            Globally, over 420 million people have diabetes, and approximately one-third develop DR.
            Early detection can prevent up to 95% of vision loss.
          </p>
          <p>
            Manual grading by trained ophthalmologists is time-consuming, expensive, and inaccessible
            in many parts of the world. AI-based automated screening can enable population-level
            risk stratification, flagging high-risk patients for specialist referral.
          </p>
          <p>
            This project demonstrates how a pretrained deep learning model, served through a modern
            web API, can deliver real-time DR grading in a browser — no specialist hardware required.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">Resources &amp; References</h2>
        <ul className="space-y-3">
          {[
            { label: 'Pretrained Model (HF Hub)',  href: MODEL_INFO.url },
            { label: 'APTOS 2019 Blindness Detection Dataset', href: 'https://www.kaggle.com/c/aptos2019-blindness-detection' },
            { label: 'EfficientNet Paper (Tan & Le, 2019)',    href: 'https://arxiv.org/abs/1905.11946' },
            { label: 'Grad-CAM Paper (Selvaraju et al., 2017)',href: 'https://arxiv.org/abs/1610.02391' },
            { label: 'FastAPI Documentation',       href: 'https://fastapi.tiangolo.com' },
            { label: 'International DR Guidelines (ETDRS)',   href: 'https://www.aao.org/eye-health/diseases/diabetic-retinopathy-diagnosis' },
          ].map(r => (
            <li key={r.href}>
              <a href={r.href} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-teal-700 hover:underline">
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" /> {r.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-6 text-center">
        <p className="text-sm text-teal-800 mb-3">Ready to try the AI screening tool?</p>
        <Link to="/detection" className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-teal-800 transition text-sm">
          Go to Detection Dashboard
        </Link>
      </div>
    </div>
  )
}
