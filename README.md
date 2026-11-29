# Diabetic Retinopathy Detection — Full-Stack AI Web Application

> **Medical & Educational Use Disclaimer:** This application is for **educational and research purposes only**. The model (`Aldahmashi/DR-EfficientNetB0`) achieved 72% overall accuracy on APTOS 2019 validation data. It is **not** clinically validated and must **not** be used for medical diagnosis or treatment decisions.

---

## Overview

A complete, production-ready Diabetic Retinopathy (DR) AI screening web application:

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite 5 + Tailwind CSS 3 + Recharts — deployable to Netlify |
| **Backend** | Python 3.11 + FastAPI + Keras/TensorFlow — deployable to Render (Docker) |
| **AI Model** | `Aldahmashi/DR-EfficientNetB0` — EfficientNetB0 fine-tuned on APTOS 2019 (Hugging Face Hub) |
| **Features** | 5-grade DR classification · Grad-CAM heatmaps · PDF reports · Session history |

---

## Repository Structure

```
dr_detection/
├── backend/                        ← FastAPI inference server
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py               ← Env-based settings (Pydantic)
│   │   ├── gradcam.py              ← Grad-CAM heatmap generator
│   │   ├── model_service.py        ← HF Hub loader + preprocessing + inference
│   │   ├── pdf_report.py           ← ReportLab PDF generator
│   │   └── main.py                 ← FastAPI app (/health /predict /report)
│   ├── tests/
│   │   ├── test_api.py             ← pytest integration tests (real model)
│   │   └── test_all_endpoints.py   ← Quick script test of all 3 endpoints
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── requirements.txt
│
├── dr-frontend/                    ← React/Vite frontend (PRIMARY — deploy this)
│   ├── src/
│   │   ├── api/client.js           ← Fetch wrappers (/health /predict /report)
│   │   ├── components/
│   │   │   ├── Layout.jsx          ← Header + nav + footer + status badge
│   │   │   ├── ImageUploader.jsx   ← Drag-and-drop upload with preview
│   │   │   ├── ResultPanel.jsx     ← Grade badge, confidence, PDF button
│   │   │   ├── ProbabilityChart.jsx← Bar chart (Recharts) + probability bars
│   │   │   ├── GradCamViewer.jsx   ← Side-by-side original vs heatmap
│   │   │   ├── HistoryTable.jsx    ← Session history table
│   │   │   └── Disclaimer.jsx      ← Medical disclaimer component
│   │   ├── hooks/
│   │   │   ├── useBackendHealth.js ← Health polling hook
│   │   │   └── usePrediction.js    ← Prediction + PDF download hook
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── DetectionPage.jsx   ← Main dashboard
│   │   │   ├── ModelPage.jsx
│   │   │   ├── HowItWorksPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   ├── DisclaimerPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── config.js               ← VITE_API_URL + DR_CLASSES constants
│   │   ├── App.jsx                 ← React Router routes
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/favicon.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── netlify.toml
│   ├── .env.example
│   └── package.json
│
├── netlify/                        ← Legacy plain-HTML frontend (kept for reference)
│   └── index.html
├── frontend/                       ← Legacy Streamlit frontend (kept for reference)
│   └── app.py
│
├── render.yaml                     ← Render Blueprint for backend
├── netlify.toml                    ← (root-level, for legacy netlify/ folder)
├── .gitignore
└── README.md
```

---

## AI Model Details

| Property | Value |
|----------|-------|
| **Model ID** | [`Aldahmashi/DR-EfficientNetB0`](https://huggingface.co/Aldahmashi/DR-EfficientNetB0) |
| **Architecture** | EfficientNetB0 (Keras Application, fine-tuned) |
| **Framework** | Keras 3 / TensorFlow 2.x |
| **Training Dataset** | APTOS 2019 Blindness Detection |
| **Input** | 224 × 224 × 3 RGB — float32 in [0, 255]; internal Rescaling(÷255) + Normalization |
| **Output** | 5-class softmax |
| **Validation Accuracy** | 72% (550 held-out images) |
| **Macro F1 / Weighted F1** | 0.57 / 0.73 |
| **License** | MIT |
| **Model file** | `final_model.keras` (~33 MB, downloaded from HF Hub at startup) |

### DR Severity Classes

| Grade | Label | Clinical Meaning |
|-------|-------|-----------------|
| 0 | No DR | No signs of diabetic retinopathy |
| 1 | Mild | Microaneurysms only |
| 2 | Moderate | More than microaneurysms, less than severe |
| 3 | Severe | Extensive hemorrhages, venous beading |
| 4 | Proliferative | Neovascularization or vitreous hemorrhage |

---

## Backend API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Service metadata |
| `GET` | `/health` | Health check — model loaded status, classes, input size |
| `POST` | `/predict` | Upload image → JSON (grade, label, confidence, probabilities, Grad-CAM base64) |
| `POST` | `/report` | Upload image → downloadable PDF screening report |

### Environment Variables (backend)

| Variable | Default | Description |
|----------|---------|-------------|
| `HF_MODEL_ID` | `Aldahmashi/DR-EfficientNetB0` | Hugging Face repo ID |
| `HF_MODEL_FILENAME` | `final_model.keras` | Filename inside the HF repo |
| `HF_TOKEN` | _(empty)_ | HF access token (not needed for public model) |
| `ALLOWED_ORIGINS` | `*` | CORS allowed origins (set to your Netlify URL in production) |
| `MAX_IMAGE_SIZE_MB` | `10` | Max upload size |
| `API_KEY` | _(empty)_ | Optional `X-API-Key` header auth |
| `PORT` | `8000` | Server port |

---

## Local Development

### 1 — Backend (FastAPI + AI Model)

```powershell
cd backend

# Activate venv (Windows PowerShell)
..\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Start server (model downloads from HF Hub on first run ~33 MB)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Verify: open `http://localhost:8000/health` — wait for `"model_loaded": true`.

### 2 — Run Backend Tests

```powershell
cd c:\Projects\biology\dr_detection
.venv\Scripts\python.exe -m pytest backend\tests\test_api.py -v
```

Expected output:
```
backend/tests/test_api.py::test_health_and_real_inference PASSED   [100%]
1 passed in ~12s
```

### 3 — Frontend (React/Vite)

```powershell
cd dr-frontend

# Copy env file and set local backend URL
copy .env.example .env
# Edit .env: VITE_API_URL=http://localhost:8000

npm install
npm run dev
# Open http://localhost:5173
```

### 4 — Build Production Frontend

```powershell
cd dr-frontend
npm install
npm run build
# Output: dr-frontend/dist/
```

---

## Deployment Guide

### Step 1 — Deploy Backend to Render

**Render requires a GitHub repository.** This is the only step that needs Git.

1. Push the `dr_detection/` folder to a new GitHub repository.
2. Go to [render.com](https://render.com) → **New → Blueprint**.
3. Connect your GitHub repo — Render reads `render.yaml` automatically.
4. Set the secret env var: `API_KEY` = any secret string (optional).
5. Click **Apply** — Render builds the Docker image and starts the service.
6. Wait for `"model_loaded": true` on `https://your-service.onrender.com/health`.
7. **Copy the public URL** — e.g. `https://dr-detection-api.onrender.com`.

> **Free tier note:** Render free services sleep after 15 min of inactivity.
> The first request after sleep will take 30–60 s while the service wakes and
> re-downloads the model (~33 MB). The frontend shows a "Model loading…" banner.

**Alternative: Render Web Service (manual, without Blueprint)**

1. New → Web Service → Connect repo
2. Root Directory: `backend`  
3. Runtime: **Docker**  
4. Health Check Path: `/health`  
5. Add env vars as listed above.

---

### Step 2 — Deploy Frontend to Netlify (No Git Required)

#### Option A — Netlify Drop (Drag & Drop — Recommended)

1. Set `VITE_API_URL` in `dr-frontend/.env`:
   ```
   VITE_API_URL=https://your-render-service.onrender.com
   ```
2. Build the frontend:
   ```powershell
   cd dr-frontend
   npm run build
   ```
3. Open [netlify.com/drop](https://app.netlify.com/drop) in your browser.
4. Drag the `dr-frontend/dist/` folder onto the page.
5. Netlify instantly publishes it and gives you a public URL like `https://random-name.netlify.app`.

> **No Git, no CLI, no account required beyond a Netlify login.**

#### Option B — Netlify CLI (Manual Deploy)

```powershell
# Install Netlify CLI globally
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd dr-frontend
netlify deploy --dir=dist --prod
```

#### Option C — Netlify Git-Based (CI/CD)

If you pushed to GitHub:
1. New site → Import from Git → select your repo.
2. Base directory: `dr-frontend`  
3. Build command: `npm run build`  
4. Publish directory: `dr-frontend/dist`  
5. Add env var: `VITE_API_URL` = your Render backend URL.

---

### Step 3 — Update CORS on Backend

Once you have the Netlify URL (e.g. `https://my-dr-site.netlify.app`), go to your Render service:

- Environment → `ALLOWED_ORIGINS` → `https://my-dr-site.netlify.app`
- Redeploy the service (Render does this automatically on env var change).

---

## Environment Variables Summary

### Frontend (`dr-frontend/.env`)

```env
VITE_API_URL=https://your-render-backend.onrender.com
```

### Backend (Render dashboard or `.env` locally)

```env
HF_MODEL_ID=Aldahmashi/DR-EfficientNetB0
HF_MODEL_FILENAME=final_model.keras
ALLOWED_ORIGINS=https://your-netlify-site.netlify.app
MAX_IMAGE_SIZE_MB=10
API_KEY=                  # optional
HF_TOKEN=                 # optional, not needed for public model
PORT=8000
```

---

## Tested Features

| Feature | Status | Notes |
|---------|--------|-------|
| Frontend `npm install` | ✅ Tested | 362 packages, Node 26 |
| Frontend `npm run build` | ✅ Tested | 4.62 s, dist/ generated |
| Backend model load | ✅ Tested | TF 2.21 / Keras 3.15 / HF Hub 2.5 |
| `GET /health` | ✅ Tested | Returns `model_loaded: true` |
| `POST /predict` (real inference) | ✅ Tested | Grade 0–4, confidence, 5 probabilities |
| Grad-CAM overlay | ✅ Tested | base64 PNG returned |
| `POST /report` | ✅ Tested | Valid PDF bytes, `%PDF` header |
| Input validation — wrong type | ✅ Tested | HTTP 415 |
| Input validation — corrupt image | ✅ Tested | HTTP 400 |
| Frontend SPA routing | ✅ Configured | `netlify.toml` redirect |
| Security headers | ✅ Configured | X-Frame-Options, CSP, etc. |

---

## Remaining Steps That Require Your Action

1. **Push to GitHub** (needed for Render backend deployment).
2. **Create Render account** and deploy backend via Blueprint or Web Service.
3. **Wait for backend health** check to return `model_loaded: true`.
4. **Set `VITE_API_URL`** in `dr-frontend/.env` to your Render URL.
5. **Run `npm run build`** in `dr-frontend/` to generate the dist folder.
6. **Upload `dist/` to Netlify Drop** at [app.netlify.com/drop](https://app.netlify.com/drop).
7. **Update `ALLOWED_ORIGINS`** in Render to your Netlify URL and redeploy backend.
8. **Verify** the live Netlify site — upload a fundus image and confirm predictions work.
