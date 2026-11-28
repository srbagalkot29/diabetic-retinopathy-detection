# Diabetic Retinopathy Detection Web Application

A full-stack, educational Diabetic Retinopathy (DR) screening web application powered by the pretrained **`Aldahmashi/DR-EfficientNetB0`** model from Hugging Face, served via a **FastAPI** inference backend and a responsive **Streamlit** dashboard.

> **Medical & Educational Use Disclaimer:** This application is strictly for **educational and research purposes**. The underlying model (`Aldahmashi/DR-EfficientNetB0`) achieved **72% overall accuracy** (Macro F1: `0.57`, Weighted F1: `0.73`) on 550 held-out APTOS 2019 validation images, with lower recall on minority grades. It is **not** clinically validated and must **not** be used for medical diagnosis or treatment decisions.

---

## Architecture & Repository Structure

```text
dr_detection/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py          # Environment-based configuration (API key, CORS, limits)
│   │   ├── gradcam.py         # EfficientNetB0 Grad-CAM heatmap generator
│   │   ├── model_service.py   # Hugging Face Hub loader, preprocessing & inference
│   │   └── main.py            # FastAPI app (/health, /predict)
│   ├── tests/
│   │   └── test_api.py        # Integration tests with real model inference
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile             # Container image for Render / Google Cloud Run
│   └── requirements.txt
├── frontend/
│   ├── .streamlit/
│   │   └── config.toml        # Clinical UI theme & upload limits
│   ├── .env.example
│   ├── app.py                 # Responsive Streamlit dashboard
│   ├── pdf_report.py          # ReportLab PDF screening report generator
│   └── requirements.txt
├── .gitignore
├── render.yaml                # Render Blueprint for one-click backend deployment
└── README.md
```

---

## Pretrained Model Details

- **Model:** [`Aldahmashi/DR-EfficientNetB0`](https://huggingface.co/Aldahmashi/DR-EfficientNetB0)
- **License:** MIT
- **Framework:** Keras 3 (`final_model.keras`, ~33.4 MB)
- **Input:** `224 × 224 × 3` RGB (`float32` in `[0, 255]`; internal `Rescaling(÷255)` + `Normalization`)
- **Output Classes (5-class softmax):**
  - `0`: **No DR** — No signs of diabetic retinopathy
  - `1`: **Mild** — Microaneurysms only
  - `2`: **Moderate** — More than microaneurysms, less than severe
  - `3`: **Severe** — Extensive hemorrhages, venous beading
  - `4`: **Proliferative** — Neovascularization or vitreous hemorrhage

---

## Local Development

### 1. Start the FastAPI Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Verify health check: `http://localhost:8000/health`

### 2. Start the Streamlit Frontend
In a separate terminal:
```bash
cd frontend
pip install -r requirements.txt
# Set BACKEND_API_URL=http://localhost:8000 in .env (optional for local default)
streamlit run app.py
```
Open `http://localhost:8501` in any browser.

---

## Cloud Deployment Guide

### Step 1: Push to GitHub
Create a new GitHub repository and push the contents of `dr_detection/` to `main`.

### Step 2: Deploy the FastAPI Backend (Render or Google Cloud Run)

#### Option A: Render (Recommended Free Tier)
1. Sign in to [Render](https://render.com) and click **New → Blueprint** (or **New → Web Service**).
2. Connect your GitHub repository.
3. If using **Web Service** manually:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker`
   - **Health Check Path:** `/health`
   - **Environment Variables:**
     - `HF_MODEL_ID` = `Aldahmashi/DR-EfficientNetB0`
     - `HF_MODEL_FILENAME` = `final_model.keras`
     - `ALLOWED_ORIGINS` = `*` (or your Streamlit Community Cloud URL)
     - `API_KEY` = *(optional secret key)*
4. Once deployed, note your public HTTPS URL (e.g. `https://dr-detection-api.onrender.com`).

#### Option B: Google Cloud Run
```bash
cd backend
gcloud run deploy dr-detection-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1
```

### Step 3: Deploy the Streamlit Frontend (Streamlit Community Cloud)
1. Sign in to [Streamlit Community Cloud](https://share.streamlit.io).
2. Click **New app** and select your GitHub repository.
3. Set:
   - **Branch:** `main`
   - **Main file path:** `frontend/app.py`
4. Open **Advanced settings → Secrets** and add:
   ```toml
   BACKEND_API_URL = "https://your-deployed-backend-url"
   # BACKEND_API_KEY = "your-secret-api-key"  # Only if API_KEY is set on backend
   ```
5. Click **Deploy**.

---

## Updating & Redeploying
1. Edit the code locally and test with `pytest` / `streamlit run app.py`.
2. Commit and push your changes to the `main` branch on GitHub:
   ```bash
   git add .
   git commit -m "Update application"
   git push origin main
   ```
3. Both **Render** and **Streamlit Community Cloud** automatically rebuild and redeploy when changes are pushed to `main`.
