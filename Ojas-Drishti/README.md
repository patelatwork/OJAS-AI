# Ojas-Drishti

Ojas-Drishti is a ViT-powered Ayurvedic plant classification microservice that accepts an image and returns a normalized herb name with confidence.

## Repository Structure

```text
Ojas-Drishti/
├── main.py
├── requirements.txt
├── .env
├── .gitignore
└── README.md
```

## Setup

1. Create and activate a virtual environment (recommended).
2. Install dependencies:

```bash
pip install -r requirements.txt
```

## Run

Default local run command:

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

The service loads model `dima806/medicinal_plants_image_detection` on startup.

## Docker Setup

Build the image (this will download and cache the model weights during build so startup is instant):

```bash
docker build -t ojas-drishti-api .
```

Run the container:

```bash
docker run -d -p 8001:8001 --env-file .env ojas-drishti-api
```

Then test the health endpoint:

```bash
curl http://localhost:8001/health
```

## Environment Variables

The `.env` file supports lightweight local configuration:

```env
ALLOWED_ORIGINS=http://localhost:8000,http://localhost:3000
PORT=8001
CONFIDENCE_THRESHOLD=0.50
```

Notes:
- `ALLOWED_ORIGINS` controls CORS.
- `CONFIDENCE_THRESHOLD` is used to guard low-confidence predictions.

## API

### GET /

Simple health ping.

Response:

```json
{"status": "Ojas-Drishti API is awake"}
```

### GET /health

Detailed health endpoint.

Example response:

```json
{
	"status": "ok",
	"service": "herb-vision-api",
	"model": "dima806/medicinal_plants_image_detection",
	"confidence_threshold": 0.5
}
```

### POST /predict

Accepts multipart form-data with key `file`.

Success response:

```json
{
	"status": "success",
	"herb_name": "Brahmi",
	"raw_label": "Bhrami",
	"confidence": 98.52
}
```

Low-confidence response (guardrail):

```json
{
	"status": "warning",
	"message": "Plant not clearly recognized. Please upload a clearer image.",
	"herb_name": "Tulsi",
	"raw_label": "Tulasi",
	"confidence": 42.73
}
```

## Quick Test with cURL

```bash
curl -X POST "http://localhost:8001/predict" \
	-H "accept: application/json" \
	-H "Content-Type: multipart/form-data" \
	-F "file=@/absolute/path/to/your/herb-image.jpg"
```

## Label Normalization

The API normalizes known misspelled/variant labels before returning `herb_name`.
Examples:
- `Tulasi` -> `Tulsi`
- `Bhrami` -> `Brahmi`
- `Doddpathre` -> `Doddapatre`

This keeps downstream RAG or SLM systems consistent and reduces query mismatches.

## Integration Guide

### Main Backend (core-backend)

The frontend should upload images to your main backend (`/scan-herb`).
The main backend forwards the file to this microservice (`/predict`), then uses the returned `herb_name` for RAG lookup.

Install in main backend:

```bash
pip install requests
```

Example backend endpoint:

```python
import requests
from fastapi import FastAPI, File, HTTPException, UploadFile

app = FastAPI()
VISION_API_URL = "http://localhost:8001/predict"


@app.post("/scan-herb")
async def scan_herb_and_get_details(image: UploadFile = File(...)):
    image_bytes = await image.read()
    files = {"file": (image.filename, image_bytes, image.content_type)}

    vision_response = requests.post(VISION_API_URL, files=files, timeout=30)
    if vision_response.status_code != 200:
        raise HTTPException(status_code=500, detail="Vision API failed.")

    vision_data = vision_response.json()
    detected_herb = vision_data.get("herb_name")

    # Query ChromaDB + SLM here
    slm_response = f"Retrieving Ayurvedic properties for {detected_herb} from Samhitas..."

    return {
        "identified_herb": detected_herb,
        "confidence": vision_data.get("confidence"),
        "vision_status": vision_data.get("status"),
        "ayurvedic_details": slm_response,
    }
```

### Frontend (react-pwa)

Frontend only talks to main backend, not this vision service directly.

```javascript
const handleImageUpload = async (event) => {
	const file = event.target.files[0];
	const formData = new FormData();
	formData.append("image", file);

	const response = await fetch("http://localhost:8000/scan-herb", {
		method: "POST",
		body: formData,
	});

	const data = await response.json();
	console.log("Found:", data.identified_herb);
	console.log("Details:", data.ayurvedic_details);
};
```

