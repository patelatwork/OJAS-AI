import io
import os
import time

import torch
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from transformers import ViTForImageClassification, ViTImageProcessor

load_dotenv()

MODEL_NAME = "dima806/medicinal_plants_image_detection"
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.50"))

NORMALIZED_LABELS = {
    "Tulasi": "Tulsi",
    "Bhrami": "Brahmi",
    "Doddpathre": "Doddapatre",
    "Gauva": "Guava",
    "Curry": "Curry Leaf",
    "Curry_Leaf": "Curry Leaf",
    "Palak(Spinach)": "Spinach",
    "Lemon_grass": "Lemongrass",
    "Amruta_Balli": "Amrutaballi",
    "Betel_Nut": "Betel Nut",
    "Wood_sorel": "Wood Sorrel",
    "Raktachandini": "Raktachandani",
    "Seethapala": "Sitaphal",
}


def clean_label(raw_label: str) -> str:
    return NORMALIZED_LABELS.get(raw_label, raw_label.replace("_", " "))


app = FastAPI(title="Herb Vision API", version="1.0.0")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "*")
origins = [origin.strip() for origin in allowed_origins.split(",") if origin.strip()]
if not origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading ViT model... (this may take a moment)")
_model_load_start = time.perf_counter()
processor = ViTImageProcessor.from_pretrained(MODEL_NAME)
model = ViTForImageClassification.from_pretrained(MODEL_NAME)
print(f"ViT model loaded in {time.perf_counter() - _model_load_start:.2f}s")


@app.get("/")
def root() -> dict:
    return {"status": "Ojas-Drishti API is awake"}


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": "herb-vision-api",
        "model": MODEL_NAME,
        "confidence_threshold": CONFIDENCE_THRESHOLD,
    }


@app.post("/predict")
async def predict_image(file: UploadFile = File(...)) -> dict:
    request_start = time.perf_counter()
    print(
        f"[REQUEST] /predict filename={file.filename} content_type={file.content_type}"
    )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File provided is not an image.")

    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        inputs = processor(images=image, return_tensors="pt")
        with torch.no_grad():
            outputs = model(**inputs)
            probabilities = torch.nn.functional.softmax(outputs.logits, dim=-1)

        confidence_tensor, predicted_idx_tensor = torch.max(probabilities, dim=-1)
        confidence = float(confidence_tensor.item())
        predicted_class_idx = int(predicted_idx_tensor.item())

        raw_label = model.config.id2label[predicted_class_idx]
        predicted_herb = clean_label(raw_label)
        confidence_percent = round(confidence * 100, 2)

        latency_ms = (time.perf_counter() - request_start) * 1000
        print(
            "[PREDICT] "
            f"raw_label={raw_label} normalized_label={predicted_herb} "
            f"confidence={confidence_percent}% latency_ms={latency_ms:.1f}"
        )

        if confidence < CONFIDENCE_THRESHOLD:
            return {
                "status": "warning",
                "message": "Plant not clearly recognized. Please upload a clearer image.",
                "herb_name": predicted_herb,
                "raw_label": raw_label,
                "confidence": confidence_percent,
            }

        return {
            "status": "success",
            "herb_name": predicted_herb,
            "raw_label": raw_label,
            "confidence": confidence_percent,
        }
    except HTTPException:
        raise
    except Exception as exc:
        print(f"[ERROR] prediction failed: {exc}")
        raise HTTPException(status_code=500, detail=str(exc)) from exc
