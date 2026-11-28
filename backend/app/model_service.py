"""Model loading, preprocessing, and inference service for DR-EfficientNetB0."""

from __future__ import annotations

import io
import logging
from typing import Any, Dict, List, Optional, Tuple

import keras
import numpy as np
from huggingface_hub import hf_hub_download
from PIL import Image, UnidentifiedImageError

from app.config import Settings
from app.gradcam import generate_gradcam_overlay

logger = logging.getLogger(__name__)

# Exact class order documented in Aldahmashi/DR-EfficientNetB0 model card
DR_CLASSES: List[Dict[str, Any]] = [
    {
        "grade": 0,
        "label": "No DR",
        "clinical_meaning": "No signs of diabetic retinopathy",
    },
    {
        "grade": 1,
        "label": "Mild",
        "clinical_meaning": "Microaneurysms only",
    },
    {
        "grade": 2,
        "label": "Moderate",
        "clinical_meaning": "More than microaneurysms, less than severe",
    },
    {
        "grade": 3,
        "label": "Severe",
        "clinical_meaning": "Extensive hemorrhages, venous beading",
    },
    {
        "grade": 4,
        "label": "Proliferative",
        "clinical_meaning": "Neovascularization or vitreous hemorrhage",
    },
]

INPUT_SIZE: Tuple[int, int] = (224, 224)


class DRModelService:
    """Manages lifecycle and inference for the pretrained DR EfficientNetB0 model."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.model: Optional[keras.Model] = None
        self.model_path: Optional[str] = None

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def load(self) -> None:
        """Download weights from Hugging Face Hub and load the Keras model once."""
        if self.model is not None:
            return

        logger.info(
            "Downloading %s (%s) from Hugging Face Hub...",
            self.settings.hf_model_id,
            self.settings.hf_model_filename,
        )
        self.model_path = hf_hub_download(
            repo_id=self.settings.hf_model_id,
            filename=self.settings.hf_model_filename,
            token=self.settings.hf_token,
        )
        logger.info("Loading Keras model from %s...", self.model_path)
        self.model = keras.saving.load_model(self.model_path, compile=False)
        logger.info(
            "Model loaded successfully. Input shape: %s, Output shape: %s",
            self.model.input_shape,
            self.model.output_shape,
        )

    @staticmethod
    def preprocess_image(image_bytes: bytes) -> Tuple[Image.Image, np.ndarray]:
        """Decode image bytes in memory and apply exact model preprocessing.

        Per Aldahmashi/DR-EfficientNetB0 model card:
        - Convert to RGB
        - Resize to 224x224
        - Cast to float32 in [0, 255] (the Keras model includes internal
          Rescaling(1/255) and per-channel Normalization layers)
        """
        try:
            pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except (UnidentifiedImageError, OSError) as exc:
            raise ValueError("Invalid or corrupted image file.") from exc

        resized_img = pil_img.resize(INPUT_SIZE, Image.Resampling.BILINEAR)
        arr = np.expand_dims(np.array(resized_img, dtype=np.float32), axis=0)
        return resized_img, arr

    def predict(
        self, image_bytes: bytes, include_gradcam: bool = True
    ) -> Dict[str, Any]:
        """Run inference on an in-memory retinal image."""
        if self.model is None:
            raise RuntimeError("Model is not loaded.")

        resized_img, img_array = self.preprocess_image(image_bytes)
        raw_preds = self.model.predict(img_array, verbose=0)
        probs = np.asarray(raw_preds[0], dtype=np.float64)

        # Normalize defensively in case of floating-point drift
        prob_sum = float(np.sum(probs))
        if prob_sum > 0:
            probs = probs / prob_sum

        pred_idx = int(np.argmax(probs))
        pred_meta = DR_CLASSES[pred_idx]
        confidence = float(probs[pred_idx])

        probabilities = {
            cls_info["label"]: round(float(probs[i]), 6)
            for i, cls_info in enumerate(DR_CLASSES)
        }

        gradcam_b64: Optional[str] = None
        if include_gradcam:
            gradcam_b64 = generate_gradcam_overlay(
                model=self.model,
                img_array=img_array,
                original_rgb=resized_img,
                class_index=pred_idx,
            )

        return {
            "predicted_grade": pred_meta["grade"],
            "predicted_label": pred_meta["label"],
            "clinical_meaning": pred_meta["clinical_meaning"],
            "confidence": round(confidence, 6),
            "probabilities": probabilities,
            "gradcam_base64": gradcam_b64,
            "model_id": self.settings.hf_model_id,
            "disclaimer": (
                "Educational and research use only. Not clinically validated "
                "and not intended for medical diagnosis."
            ),
        }
