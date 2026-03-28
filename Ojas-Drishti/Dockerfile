# Use a slim Python image to keep the container size manageable
FROM python:3.10-slim

# Set the working directory
WORKDIR /app

# Copy dependencies first (to leverage Docker layer caching)
COPY requirements.txt .

# Install dependencies without caching to save space
RUN pip install --no-cache-dir -r requirements.txt

# HACKATHON PRO-TIP: Cache the Hugging Face model during the build!
# This bakes the ~340MB model directly into the image so startup is instant.
RUN python -c "from transformers import ViTImageProcessor, ViTForImageClassification; \
ViTImageProcessor.from_pretrained('dima806/medicinal_plants_image_detection'); \
ViTForImageClassification.from_pretrained('dima806/medicinal_plants_image_detection')"

# Copy the rest of the application code
COPY . .

# Expose the port we agreed on
EXPOSE 8001

# Command to run the application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
