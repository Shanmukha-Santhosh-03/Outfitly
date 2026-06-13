from fastapi import FastAPI, UploadFile, File, Form
from sentence_transformers import SentenceTransformer
import tensorflow as tf
import numpy as np
from PIL import Image
import json
import io

app = FastAPI()

# Load model
model = tf.keras.models.load_model("outfitly_type_classifier.keras")

# Load class names
with open("class_names.json") as f:
    class_names = json.load(f)

IMG_SIZE = (224, 224)

def preprocess_image(image_bytes):
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize(IMG_SIZE)
    img_array = np.array(image)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)
    return img_array

@app.post("/predict-type")
async def predict_type(file: UploadFile = File(...)):
    image_bytes = await file.read()
    input_tensor = preprocess_image(image_bytes)

    predictions = model.predict(input_tensor)[0]
    idx = int(np.argmax(predictions))

    return {
        "type": class_names[idx],
        "confidence": float(predictions[idx])
    }

model1 = SentenceTransformer('clip-ViT-B-32')
@app.post("/generate-embedding")
async def generate_embedding(
    file: UploadFile = File(...), 
    metadata: str = Form(...)
):
    # 1. Read the bytes ONCE
    image_bytes = await file.read()
    
    # 2. Use io.BytesIO to create a fresh "file-like" object for PIL
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    
    # 3. Generate embeddings
    img_emb = model1.encode(image)
    text_emb = model1.encode(metadata)
    
    # 4. Combine and convert to list
    final_embedding = ((img_emb + text_emb) / 2).tolist()
    
    print(f"Generated embedding of length: {len(final_embedding)}") # DEBUG LOG
    return {"embedding": final_embedding}

@app.get("/embed-text")
async def embed_text(text: str):
    try:
        if not text:
            return {"error": "No text provided"}, 400
            
        # Use your CLIP model (model1) to encode the text
        vector = model1.encode(text).tolist()
        
        return {"embedding": vector}
    except Exception as e:
        return {"error": str(e)}, 500