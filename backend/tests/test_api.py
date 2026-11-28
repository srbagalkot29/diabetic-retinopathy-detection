"""Integration tests for the FastAPI DR Detection backend using real model inference."""

from __future__ import annotations

import io
import os
import sys

from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

# Ensure backend/ is importable
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app  # noqa: E402


def _create_synthetic_fundus_png() -> bytes:
    """Create a realistic-looking synthetic fundus test image in memory."""
    img = Image.new("RGB", (320, 320), (10, 10, 12))
    draw = ImageDraw.Draw(img)
    # Retina disc
    draw.ellipse((30, 30, 290, 290), fill=(175, 72, 38))
    # Optic disc
    draw.ellipse((190, 125, 235, 170), fill=(245, 200, 120))
    # Vessel-like lines
    draw.line((210, 148, 95, 95), fill=(110, 25, 18), width=4)
    draw.line((210, 148, 90, 210), fill=(110, 25, 18), width=4)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_and_real_inference() -> None:
    with TestClient(app) as client:
        # 1. Health endpoint
        health_resp = client.get("/health")
        assert health_resp.status_code == 200
        health_data = health_resp.json()
        assert health_data["status"] == "healthy"
        assert health_data["model_loaded"] is True
        assert health_data["classes"] == [
            "No DR",
            "Mild",
            "Moderate",
            "Severe",
            "Proliferative",
        ]

        # 2. Real model inference with Grad-CAM
        img_bytes = _create_synthetic_fundus_png()
        pred_resp = client.post(
            "/predict?include_gradcam=true",
            files={"file": ("fundus_test.png", img_bytes, "image/png")},
        )
        assert pred_resp.status_code == 200, pred_resp.text
        data = pred_resp.json()

        assert 0 <= data["predicted_grade"] <= 4
        assert data["predicted_label"] in health_data["classes"]
        assert 0.0 <= data["confidence"] <= 1.0
        assert len(data["probabilities"]) == 5
        assert abs(sum(data["probabilities"].values()) - 1.0) < 1e-3
        assert data["gradcam_base64"] is not None and len(data["gradcam_base64"]) > 100

        # 3. Validation: unsupported media type
        bad_type = client.post(
            "/predict",
            files={"file": ("notes.txt", b"hello", "text/plain")},
        )
        assert bad_type.status_code == 415

        # 4. Validation: corrupted image bytes
        bad_img = client.post(
            "/predict",
            files={"file": ("broken.png", b"not-a-real-png", "image/png")},
        )
        assert bad_img.status_code == 400
        print("ALL BACKEND & REAL MODEL INFERENCE TESTS PASSED:", data["predicted_label"], data["confidence"])


if __name__ == "__main__":
    test_health_and_real_inference()
