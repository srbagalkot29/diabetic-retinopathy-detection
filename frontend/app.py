"""Streamlit frontend for Diabetic Retinopathy Detection."""

from __future__ import annotations

import base64
import io
import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional

import requests
import streamlit as st
from dotenv import load_dotenv
from PIL import Image

from pdf_report import generate_pdf_report

load_dotenv()

# ---------------------------------------------------------------------------
# Configuration (environment variables or Streamlit Community Cloud secrets)
# ---------------------------------------------------------------------------
def _get_config_value(key: str, default: str = "") -> str:
    """Read config from Streamlit secrets first, then environment variables."""
    try:
        if key in st.secrets:
            return str(st.secrets[key]).strip()
    except Exception:
        pass
    return os.getenv(key, default).strip()


BACKEND_API_URL = _get_config_value("BACKEND_API_URL", "http://localhost:8000").rstrip("/")
BACKEND_API_KEY = _get_config_value("BACKEND_API_KEY", "")

DR_SEVERITY_INFO = [
    {"grade": 0, "label": "No DR", "color": "#15803D", "bg": "#DCFCE7", "meaning": "No signs of diabetic retinopathy"},
    {"grade": 1, "label": "Mild", "color": "#A16207", "bg": "#FEF9C3", "meaning": "Microaneurysms only"},
    {"grade": 2, "label": "Moderate", "color": "#C2410C", "bg": "#FFEDD5", "meaning": "More than microaneurysms, less than severe"},
    {"grade": 3, "label": "Severe", "color": "#B91C1C", "bg": "#FEE2E2", "meaning": "Extensive hemorrhages, venous beading"},
    {"grade": 4, "label": "Proliferative", "color": "#7F1D1D", "bg": "#FECACA", "meaning": "Neovascularization or vitreous hemorrhage"},
]

# ---------------------------------------------------------------------------
# Page Setup & Styling
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="Diabetic Retinopathy AI Screening",
    page_icon="👁️",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.markdown(
    """
    <style>
    .block-container {
        padding-top: 1.5rem;
        padding-bottom: 2rem;
    }
    .disclaimer-box {
        background-color: #FEF2F2;
        border: 1px solid #FCA5A5;
        border-left: 5px solid #DC2626;
        border-radius: 8px;
        padding: 0.9rem 1.1rem;
        color: #7F1D1D;
        font-size: 0.92rem;
        margin-bottom: 1.2rem;
    }
    .result-card {
        background-color: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 1.1rem 1.25rem;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
        margin-bottom: 1rem;
    }
    .grade-pill {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 999px;
        font-weight: 700;
        font-size: 0.95rem;
    }
    .prob-row {
        margin-bottom: 0.55rem;
    }
    .prob-label {
        display: flex;
        justify-content: space-between;
        font-size: 0.9rem;
        font-weight: 600;
        color: #1E293B;
        margin-bottom: 0.2rem;
    }
    .prob-track {
        width: 100%;
        height: 10px;
        background-color: #E2E8F0;
        border-radius: 999px;
        overflow: hidden;
    }
    .prob-fill {
        height: 100%;
        border-radius: 999px;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# Backend API Helpers
# ---------------------------------------------------------------------------
def _auth_headers() -> Dict[str, str]:
    if BACKEND_API_KEY:
        return {"X-API-Key": BACKEND_API_KEY}
    return {}


@st.cache_data(ttl=20, show_spinner=False)
def check_backend_health(api_url: str) -> Dict[str, Any]:
    """Query the FastAPI /health endpoint."""
    try:
        resp = requests.get(f"{api_url}/health", timeout=8)
        if resp.status_code == 200:
            return {"reachable": True, "data": resp.json()}
        return {"reachable": False, "error": f"HTTP {resp.status_code}"}
    except requests.RequestException as exc:
        return {"reachable": False, "error": str(exc)}


def request_prediction(
    api_url: str,
    image_bytes: bytes,
    filename: str,
    content_type: str,
    include_gradcam: bool,
) -> Dict[str, Any]:
    """Send retinal image in memory to FastAPI /predict endpoint."""
    files = {"file": (filename, image_bytes, content_type)}
    params = {"include_gradcam": str(include_gradcam).lower()}
    resp = requests.post(
        f"{api_url}/predict",
        files=files,
        params=params,
        headers=_auth_headers(),
        timeout=60,
    )
    if resp.status_code != 200:
        try:
            detail = resp.json().get("detail", resp.text)
        except Exception:
            detail = resp.text
        raise RuntimeError(f"API Error ({resp.status_code}): {detail}")
    return resp.json()


# ---------------------------------------------------------------------------
# Session State Initialization
# ---------------------------------------------------------------------------
if "prediction_history" not in st.session_state:
    st.session_state.prediction_history = []
if "latest_result" not in st.session_state:
    st.session_state.latest_result = None


# ---------------------------------------------------------------------------
# Sidebar
# ---------------------------------------------------------------------------
with st.sidebar:
    st.title("👁️ DR Screening AI")
    st.caption("Pretrained EfficientNetB0 + FastAPI")

    health = check_backend_health(BACKEND_API_URL)
    if health["reachable"] and health["data"].get("model_loaded"):
        st.success("Backend API: Online & Model Ready")
    elif health["reachable"]:
        st.warning("Backend API: Online (Model Loading...)")
    else:
        st.error("Backend API: Unreachable")
        st.caption(f"Endpoint: `{BACKEND_API_URL}`")

    if st.button("Refresh API Status", use_container_width=True):
        check_backend_health.clear()
        st.rerun()

    st.divider()
    st.subheader("Analysis Options")
    enable_gradcam = st.toggle(
        "Enable Grad-CAM Heatmap",
        value=True,
        help="Highlights retinal regions contributing most to the predicted grade.",
    )

    st.divider()
    st.subheader("5 DR Severity Classes")
    for item in DR_SEVERITY_INFO:
        st.markdown(
            f"<div style='margin-bottom:6px;'>"
            f"<span class='grade-pill' style='background:{item['bg']};color:{item['color']};font-size:0.8rem;'>"
            f"Grade {item['grade']}: {item['label']}</span><br>"
            f"<span style='font-size:0.82rem;color:#475569;'>{item['meaning']}</span>"
            f"</div>",
            unsafe_allow_html=True,
        )

    st.divider()
    st.subheader("Model Card Summary")
    st.markdown(
        """
        - **Model:** `Aldahmashi/DR-EfficientNetB0`
        - **Dataset:** APTOS 2019 (5 classes)
        - **Validation Accuracy:** 72% (550 images)
        - **Macro F1 / Weighted F1:** 0.57 / 0.73
        - **License:** MIT
        - **Privacy:** Images are processed in memory and not stored permanently.
        """
    )


# ---------------------------------------------------------------------------
# Main Dashboard Header & Disclaimer
# ---------------------------------------------------------------------------
st.title("Diabetic Retinopathy Detection Dashboard")
st.markdown(
    "Upload a retinal fundus photograph to evaluate Diabetic Retinopathy (DR) "
    "severity across 5 clinical grades using a pretrained **EfficientNetB0** model."
)

st.markdown(
    """
    <div class="disclaimer-box">
        <strong>Medical &amp; Educational Use Disclaimer:</strong> This application is strictly for
        <strong>educational and research purposes</strong>. The underlying model
        (<code>Aldahmashi/DR-EfficientNetB0</code>) achieved 72% accuracy on APTOS 2019 validation
        data with lower recall on minority grades (Mild, Severe, Proliferative). It is
        <strong>not</strong> a certified medical device and must <strong>not</strong> be used for
        clinical diagnosis or treatment decisions. Always consult a qualified ophthalmologist.
    </div>
    """,
    unsafe_allow_html=True,
)

# ---------------------------------------------------------------------------
# Upload & Inference Section
# ---------------------------------------------------------------------------
col_upload, col_result = st.columns([1, 1.2], gap="large")

with col_upload:
    st.subheader("1. Upload Retinal Fundus Image")
    uploaded_file = st.file_uploader(
        "Supported formats: JPG, JPEG, PNG, WEBP (Max 10 MB)",
        type=["jpg", "jpeg", "png", "webp"],
        accept_multiple_files=False,
    )

    if uploaded_file is not None:
        raw_bytes = uploaded_file.getvalue()
        try:
            preview_img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
            st.image(
                preview_img,
                caption=f"Preview: {uploaded_file.name} ({preview_img.size[0]}×{preview_img.size[1]} px)",
                use_container_width=True,
            )
        except Exception:
            st.error("Could not decode the uploaded file as an image.")
            raw_bytes = None

        if raw_bytes is not None:
            analyze_clicked = st.button(
                "Run DR Screening Analysis",
                type="primary",
                use_container_width=True,
            )
            if analyze_clicked:
                content_type = uploaded_file.type or "image/jpeg"
                with st.spinner("Running EfficientNetB0 inference on backend..."):
                    try:
                        pred_data = request_prediction(
                            api_url=BACKEND_API_URL,
                            image_bytes=raw_bytes,
                            filename=uploaded_file.name,
                            content_type=content_type,
                            include_gradcam=enable_gradcam,
                        )
                        timestamp_utc = datetime.now(timezone.utc).strftime(
                            "%Y-%m-%d %H:%M:%S UTC"
                        )
                        report_id = f"DR-{uuid.uuid4().hex[:8].upper()}"
                        record = {
                            "report_id": report_id,
                            "timestamp_utc": timestamp_utc,
                            "filename": uploaded_file.name,
                            "image_bytes": raw_bytes,
                            "prediction": pred_data,
                        }
                        st.session_state.latest_result = record
                        st.session_state.prediction_history.insert(
                            0,
                            {
                                "Report ID": report_id,
                                "Timestamp (UTC)": timestamp_utc,
                                "Image": uploaded_file.name,
                                "Grade": f"Grade {pred_data['predicted_grade']}",
                                "Severity": pred_data["predicted_label"],
                                "Confidence": f"{pred_data['confidence'] * 100:.1f}%",
                            },
                        )
                    except Exception as exc:
                        st.error(f"Prediction failed: {exc}")
    else:
        st.info("Select a retinal fundus image to preview and run screening.")


with col_result:
    st.subheader("2. Screening Results & Probabilities")
    latest = st.session_state.latest_result

    if latest is None:
        st.info("Results, class probabilities, Grad-CAM, and PDF export will appear here after analysis.")
    else:
        pred = latest["prediction"]
        grade_idx = int(pred["predicted_grade"])
        severity_meta = DR_SEVERITY_INFO[grade_idx]
        confidence_pct = float(pred["confidence"]) * 100.0

        st.markdown(
            f"""
            <div class="result-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <span class="grade-pill" style="background:{severity_meta['bg']};color:{severity_meta['color']};">
                        Grade {grade_idx} — {pred['predicted_label']}
                    </span>
                    <span style="font-size:0.85rem;color:#64748B;">
                        Report ID: <strong>{latest['report_id']}</strong>
                    </span>
                </div>
                <p style="margin-top:0.7rem;margin-bottom:0.4rem;color:#334155;">
                    <strong>Clinical Meaning:</strong> {pred['clinical_meaning']}
                </p>
                <p style="margin:0;color:#0F172A;font-size:1.05rem;">
                    <strong>Confidence Score:</strong> {confidence_pct:.2f}%
                </p>
            </div>
            """,
            unsafe_allow_html=True,
        )

        # Class Probabilities Bars
        st.markdown("**Class Probability Distribution**")
        probs: Dict[str, float] = pred.get("probabilities", {})
        for idx, item in enumerate(DR_SEVERITY_INFO):
            cls_label = item["label"]
            prob_val = float(probs.get(cls_label, 0.0))
            pct = prob_val * 100.0
            st.markdown(
                f"""
                <div class="prob-row">
                    <div class="prob-label">
                        <span>Grade {idx}: {cls_label}</span>
                        <span>{pct:.2f}%</span>
                    </div>
                    <div class="prob-track">
                        <div class="prob-fill" style="width:{min(max(pct, 0.0), 100.0):.2f}%;background:{item['color']};"></div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

        # Downloadable PDF Report
        pdf_bytes = generate_pdf_report(
            prediction=pred,
            original_image_bytes=latest.get("image_bytes"),
            report_id=latest["report_id"],
            timestamp_utc=latest["timestamp_utc"],
        )
        st.download_button(
            label="Download PDF Screening Report",
            data=pdf_bytes,
            file_name=f"{latest['report_id']}_DR_Report.pdf",
            mime="application/pdf",
            use_container_width=True,
        )

# ---------------------------------------------------------------------------
# Grad-CAM Visualization Section
# ---------------------------------------------------------------------------
if st.session_state.latest_result is not None:
    latest = st.session_state.latest_result
    gradcam_b64: Optional[str] = latest["prediction"].get("gradcam_base64")
    if gradcam_b64:
        st.divider()
        st.subheader("3. Grad-CAM Model Attention Visualization")
        st.caption(
            "Grad-CAM highlights the spatial regions in the 224×224 fundus input "
            "that most strongly influenced the EfficientNetB0 prediction."
        )
        g_col1, g_col2 = st.columns(2, gap="medium")
        with g_col1:
            orig_img = Image.open(io.BytesIO(latest["image_bytes"])).convert("RGB")
            st.image(orig_img, caption="Original Fundus Image", use_container_width=True)
        with g_col2:
            gcam_img = Image.open(io.BytesIO(base64.b64decode(gradcam_b64)))
            st.image(gcam_img, caption="Grad-CAM Attention Overlay", use_container_width=True)

# ---------------------------------------------------------------------------
# Session Prediction History
# ---------------------------------------------------------------------------
st.divider()
hist_col1, hist_col2 = st.columns([4, 1])
with hist_col1:
    st.subheader("4. Session Prediction History")
with hist_col2:
    if st.session_state.prediction_history and st.button(
        "Clear History", use_container_width=True
    ):
        st.session_state.prediction_history = []
        st.session_state.latest_result = None
        st.rerun()

if st.session_state.prediction_history:
    st.dataframe(
        st.session_state.prediction_history,
        use_container_width=True,
        hide_index=True,
    )
else:
    st.caption("No predictions run in this session yet.")
