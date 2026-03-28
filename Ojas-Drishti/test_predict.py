import requests
import sys
from pathlib import Path

# Test the /predict endpoint
API_URL = "http://localhost:8001/predict"

if len(sys.argv) < 2:
    print("Usage: python test_predict.py <path-to-image>")
    print("\nExample: python test_predict.py D:\\MyHerbImage.jpg")
    sys.exit(1)

image_path = Path(sys.argv[1])

if not image_path.exists():
    print(f"Error: File not found: {image_path}")
    sys.exit(1)

print(f"Testing /predict with: {image_path}")

with open(image_path, "rb") as f:
    files = {"file": f}
    try:
        response = requests.post(API_URL, files=files, timeout=60)
        print(f"\nStatus: {response.status_code}")
        print(f"Response:\n{response.json()}")
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to API. Is uvicorn running on port 8001?")
    except Exception as e:
        print(f"Error: {e}")
