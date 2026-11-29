"""FastAPI backend for Diabetic Retinopathy Detection using Aldahmashi/DR-EfficientNetB0."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Optional
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, File, Header, HTTPException, Query, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from app.config import Settings, get_settings
from app.model_service import DR_CLASSES, DRModelService, INPUT_SIZE
from app.pdf_report import generate_pdf_report

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

_model_service: Optional[DRModelService] = None


def get_model_service() -> DRModelService:
    """Dependency returning the singleton DRModelService."""
    if _model_service is None or not _model_service.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model is still loading or unavailable.",
        )
    return _model_service


def verify_api_key(
    x_api_key: Optional[str] = Header(default=None, alias="X-API-Key"),
    settings: Settings = Depends(get_settings),
) -> None:
    """Validate X-API-Key header when API_KEY is configured."""
    if settings.api_key and x_api_key != settings.api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API key.",
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the Hugging Face Keras model once on startup."""
    global _model_service
    settings = get_settings()
    _model_service = DRModelService(settings=settings)
    _model_service.load()
    yield
    _model_service = None


settings = get_settings()
app = FastAPI(
    title=settings.app_title,
    version=settings.app_version,
    description=(
        "REST API serving pretrained EfficientNetB0 diabetic retinopathy "
        "grading weights from Hugging Face (Aldahmashi/DR-EfficientNetB0)."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class PredictionResponse(BaseModel):
    predicted_grade: int
    predicted_label: str
    clinical_meaning: str
    confidence: float
    probabilities: dict[str, float]
    gradcam_base64: Optional[str] = None
    model_id: str
    disclaimer: str


@app.get("/")
def root() -> dict:
    """Basic service metadata endpoint."""
    return {
        "service": settings.app_title,
        "version": settings.app_version,
        "model_id": settings.hf_model_id,
        "health_endpoint": "/health",
        "predict_endpoint": "/predict",
    }


@app.get("/health")
def health_check() -> dict:
    """Health-check endpoint for cloud load balancers and frontend status."""
    loaded = _model_service is not None and _model_service.is_loaded
    return {
        "status": "healthy" if loaded else "loading",
        "model_loaded": loaded,
        "model_id": settings.hf_model_id,
        "input_size": list(INPUT_SIZE),
        "classes": [c["label"] for c in DR_CLASSES],
        "max_image_size_mb": settings.max_image_size_mb,
    }


@app.post(
    "/predict",
    response_model=PredictionResponse,
    dependencies=[Depends(verify_api_key)],
)
async def predict_dr(
    file: UploadFile = File(..., description="Retinal fundus image (JPG, PNG, WEBP)"),
    include_gradcam: bool = Query(
        default=False,
        description="Whether to compute and return a Grad-CAM overlay PNG (base64).",
    ),
    service: DRModelService = Depends(get_model_service),
) -> PredictionResponse:
    """Predict Diabetic Retinopathy severity grade from a retinal fundus image."""
    content_type = (file.content_type or "").lower()
    if content_type not in settings.allowed_content_types:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=(
                f"Unsupported file type '{content_type}'. "
                "Please upload a JPEG, PNG, or WEBP image."
            ),
        )

    # Read up to max_image_size_bytes + 1 to enforce size limit cleanly in memory
    max_bytes = settings.max_image_size_bytes
    image_bytes = await file.read(max_bytes + 1)
    if not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(image_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds the {settings.max_image_size_mb} MB size limit.",
        )

    try:
        result = service.predict(image_bytes=image_bytes, include_gradcam=include_gradcam)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    return PredictionResponse(**result)


@app.post(
    "/report",
    response_class=Response,
    dependencies=[Depends(verify_api_key)],
    summary="Generate a PDF screening report from a retinal fundus image",
)
async def generate_report(
    file: UploadFile = File(..., description="Retinal fundus image (JPG, PNG, WEBP)"),
    include_gradcam: bool = Query(default=False),
    report_id: str = Query(default="DR-REPORT"),
    timestamp_utc: str = Query(default=""),
    service: DRModelService = Depends(get_model_service),
) -> Response:
    """Run inference and return a downloadable PDF screening report."""
    content_type = (file.content_type or "").lower()
    if content_type not in settings.allowed_content_types:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                            detail=f"Unsupported file type '{content_type}'.")

    max_bytes = settings.max_image_size_bytes
    image_bytes = await file.read(max_bytes + 1)
    if not image_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file.")
    if len(image_bytes) > max_bytes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                            detail=f"Image exceeds {settings.max_image_size_mb} MB limit.")

    try:
        result = service.predict(image_bytes=image_bytes, include_gradcam=include_gradcam)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    if not timestamp_utc:
        timestamp_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    pdf_bytes = generate_pdf_report(
        prediction=result,
        original_image_bytes=image_bytes,
        report_id=report_id,
        timestamp_utc=timestamp_utc,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{report_id}_DR_Report.pdf"'},
    )
