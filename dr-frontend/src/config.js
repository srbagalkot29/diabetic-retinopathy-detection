// Central API configuration — reads VITE_API_URL from .env at build time.
// Never falls back to localhost or any private address in production.
const rawUrl = import.meta.env.VITE_API_URL || ''

export const API_BASE_URL = rawUrl.replace(/\/$/, '')

export const DR_CLASSES = [
  { grade: 0, label: 'No DR',         color: '#15803D', bg: '#DCFCE7', border: '#86EFAC', clinical: 'No signs of diabetic retinopathy detected.' },
  { grade: 1, label: 'Mild',          color: '#A16207', bg: '#FEF9C3', border: '#FDE047', clinical: 'Microaneurysms only — earliest detectable lesion.' },
  { grade: 2, label: 'Moderate',      color: '#C2410C', bg: '#FFEDD5', border: '#FDBA74', clinical: 'More than microaneurysms but less than severe DR.' },
  { grade: 3, label: 'Severe',        color: '#B91C1C', bg: '#FEE2E2', border: '#FCA5A5', clinical: 'Extensive hemorrhages and venous beading present.' },
  { grade: 4, label: 'Proliferative', color: '#7F1D1D', bg: '#FECACA', border: '#F87171', clinical: 'Neovascularization or vitreous/pre-retinal hemorrhage.' },
]

export const MODEL_INFO = {
  id:        'Aldahmashi/DR-EfficientNetB0',
  url:       'https://huggingface.co/Aldahmashi/DR-EfficientNetB0',
  framework: 'Keras 3 / TensorFlow 2.x',
  dataset:   'APTOS 2019 Blindness Detection',
  inputSize: '224 × 224 × 3 (RGB)',
  accuracy:  '72% overall (550 val images)',
  macroF1:   '0.57',
  weightedF1:'0.73',
  license:   'MIT',
}
