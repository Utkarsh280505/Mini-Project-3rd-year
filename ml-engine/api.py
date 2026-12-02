"""Flask API for the ADNI-trained MCI-to-AD research model."""

import hmac
import os
import time

import joblib
import pandas as pd
from flask import Flask, jsonify, request


MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.environ.get(
    "ADNI_MODEL_PATH",
    os.path.join(MODELS_DIR, "adni_mci_conversion_24m.joblib"),
)
FEATURE_FIELDS = (
    "ADAS_TOTAL13",
    "CDR_CDRSB",
    "FAQ_FAQTOTAL",
    "MMSE_MMSCORE",
    "AGE",
    "PTEDUCAT",
    "PTGENDER",
)
COGNITIVE_FIELDS = FEATURE_FIELDS[:4]
NUMERIC_RANGES = {
    "ADAS_TOTAL13": (0, 85),
    "CDR_CDRSB": (0, 18),
    "FAQ_FAQTOTAL": (0, 30),
    "MMSE_MMSCORE": (0, 30),
    "AGE": (40, 110),
    "PTEDUCAT": (0, 40),
}

app = Flask(__name__)


@app.before_request
def require_service_token():
    token = os.environ.get("ML_ENGINE_TOKEN")
    if not token:
        return jsonify({"error": "ML_ENGINE_TOKEN is not configured"}), 503

    provided = request.headers.get("Authorization", "").encode("utf-8")
    expected = f"Bearer {token}".encode("utf-8")
    if not hmac.compare_digest(provided, expected):
        return jsonify({"error": "Unauthorized"}), 401


if os.path.isfile(MODEL_PATH):
    model_artifact = joblib.load(MODEL_PATH)
    if not isinstance(model_artifact, dict) or "model" not in model_artifact:
        raise ValueError(f"Invalid ADNI model artifact: {MODEL_PATH}")
else:
    model_artifact = None
    app.logger.error(
        "ADNI model artifact not found at %s. Train with `python train_adni.py`; "
        "scoring will remain unavailable.",
        MODEL_PATH,
    )


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok" if model_artifact else "model_unavailable",
        "service": "neuroearly-adni-ml",
        "model_version": model_artifact["model_version"] if model_artifact else None,
        "target": model_artifact["target"] if model_artifact else None,
    })


@app.route("/adni/assess", methods=["POST"])
def assess_adni():
    if model_artifact is None:
        return jsonify({
            "error": "ADNI model artifact is unavailable; no screening score was generated"
        }), 503

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400

    unknown_fields = set(payload) - set(FEATURE_FIELDS)
    if unknown_fields:
        return jsonify({
            "error": f"Unsupported input fields: {', '.join(sorted(unknown_fields))}"
        }), 400

    if not any(payload.get(name) is not None for name in COGNITIVE_FIELDS):
        return jsonify({
            "error": "At least one baseline cognitive assessment score is required"
        }), 400

    features = {}
    for name in FEATURE_FIELDS:
        value = payload.get(name)
        if name == "PTGENDER":
            if value is not None:
                if not isinstance(value, str) or value.strip().lower() not in ("female", "male"):
                    return jsonify({"error": "PTGENDER must be Female or Male"}), 400
                features[name] = value.strip().capitalize()
            else:
                features[name] = float("nan")
            continue

        if value is None:
            features[name] = float("nan")
            continue
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return jsonify({"error": f"{name} must be a finite number or null"}), 400
        if not pd.notna(value):
            return jsonify({"error": f"{name} must be a finite number or null"}), 400
        minimum, maximum = NUMERIC_RANGES[name]
        if not minimum <= value <= maximum:
            return jsonify({
                "error": f"{name} must be between {minimum} and {maximum}"
            }), 400
        features[name] = float(value)

    try:
        started = time.perf_counter()
        row = pd.DataFrame([features], columns=FEATURE_FIELDS)
        score = float(model_artifact["model"].predict_proba(row)[0][1])
        return jsonify({
            "model_score": score,
            "model_version": model_artifact["model_version"],
            "target": model_artifact["target"],
            "calibrated": False,
            "threshold_applied": False,
            "interpretation": (
                "Experimental model score only. It is not a calibrated probability, "
                "clinical risk category, or diagnosis."
            ),
            "latency_ms": round((time.perf_counter() - started) * 1000, 1),
        })
    except (ValueError, TypeError, KeyError) as error:
        app.logger.exception("ADNI assessment failed")
        return jsonify({"error": "ADNI assessment could not be completed"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False)
