"""Grad-CAM visualization for EfficientNetB0 Keras models."""

from __future__ import annotations

import base64
import io
import logging
from typing import Optional

import keras
import matplotlib
import numpy as np
import tensorflow as tf
from PIL import Image

matplotlib.use("Agg")

logger = logging.getLogger(__name__)


def _find_last_spatial_layer(model: keras.Model) -> Optional[keras.layers.Layer]:
    """Find the last layer in the model whose output has 4 dimensions (B, H, W, C)."""
    for layer in reversed(model.layers):
        output_shape = getattr(layer, "output_shape", None)
        if output_shape is None:
            try:
                output_shape = layer.output.shape
            except Exception:
                continue
        if isinstance(output_shape, (tuple, list)) and len(output_shape) == 4:
            return layer
    return None


def generate_gradcam_overlay(
    model: keras.Model,
    img_array: np.ndarray,
    original_rgb: Image.Image,
    class_index: int,
    alpha: float = 0.42,
) -> Optional[str]:
    """Compute a Grad-CAM heatmap overlay and return it as a base64-encoded PNG."""
    spatial_layer = _find_last_spatial_layer(model)
    if spatial_layer is None:
        logger.warning("No 4D spatial layer found for Grad-CAM.")
        return None

    try:
        img_tensor = tf.convert_to_tensor(img_array, dtype=tf.float32)
        with tf.GradientTape() as tape:
            x = img_tensor
            conv_outputs = None
            for layer in model.layers:
                if isinstance(layer, keras.layers.InputLayer):
                    continue
                x = layer(x, training=False)
                if layer is spatial_layer:
                    conv_outputs = x
                    tape.watch(conv_outputs)

            if conv_outputs is None:
                logger.warning("Spatial layer was not reached during forward pass.")
                return None

            predictions = x[0] if isinstance(x, (list, tuple)) else x
            class_channel = predictions[:, class_index]

        grads = tape.gradient(class_channel, conv_outputs)
        if grads is None:
            logger.warning("Grad-CAM gradients were None.")
            return None

        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        conv_map = conv_outputs[0]
        heatmap = tf.reduce_sum(conv_map * pooled_grads, axis=-1)
        heatmap = tf.maximum(heatmap, 0)
        max_val = tf.reduce_max(heatmap)
        if max_val > 0:
            heatmap = heatmap / max_val
        heatmap_np = heatmap.numpy()

        # Resize heatmap to original_rgb (224x224) and apply jet colormap
        target_size = original_rgb.size
        heatmap_img = Image.fromarray(np.uint8(255 * heatmap_np)).resize(
            target_size, Image.Resampling.BILINEAR
        )
        heatmap_norm = np.array(heatmap_img, dtype=np.float32) / 255.0

        colormap = matplotlib.colormaps["jet"]
        colored_heatmap = np.uint8(255 * colormap(heatmap_norm)[..., :3])

        base_np = np.array(original_rgb, dtype=np.float32)
        overlay_np = np.clip(
            (1.0 - alpha) * base_np + alpha * colored_heatmap.astype(np.float32),
            0,
            255,
        ).astype(np.uint8)

        overlay_img = Image.fromarray(overlay_np)
        buf = io.BytesIO()
        overlay_img.save(buf, format="PNG")
        return base64.b64encode(buf.getvalue()).decode("ascii")
    except Exception as exc:
        logger.exception("Failed to generate Grad-CAM overlay: %s", exc)
        return None
