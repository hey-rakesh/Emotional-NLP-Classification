from fastapi import FastAPI,HTTPException
import joblib
import numpy as np
from pathlib import Path
from app.schemas import EmotionRequest, EmotionResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="Emotion Detection API",
    version="1.0.0",
    description="An NLP-based Emotion Detection API using Machine Learning"

)
BASE_DIR = Path(__file__).resolve().parent.parent

STATIC_DIR = BASE_DIR / "static"

app.mount(
    "/ui",
    StaticFiles(directory=STATIC_DIR, html=True),
    name="frontend"
)

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_DIR = BASE_DIR / "models"

model = joblib.load(MODEL_DIR / "logistic_regression.pkl")

vectorizer = joblib.load(MODEL_DIR / "tfidf_vectorizer.pkl")

emotion_mapping = joblib.load(
    MODEL_DIR / "emotion_mapping.pkl"
)

reverse_mapping = {
    value: key
    for key, value in emotion_mapping.items()
}

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"

print("STATIC DIRECTORY:", STATIC_DIR)
print("CSS EXISTS:", (STATIC_DIR / "style.css").exists())

app.mount(
    "/static",
    StaticFiles(directory=str(STATIC_DIR)),
    name="static"
)

from fastapi.responses import FileResponse

@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "vectorizer_loaded": vectorizer is not None
    }

@app.post("/predict", response_model=EmotionResponse)
def predict_emotion(data: EmotionRequest):

    try:
        # 1. Get input text
        text = data.text.strip()

        # 2. Validate input
        if not text:
            raise HTTPException(
                status_code=400,
                detail="Text cannot be empty"
            )

        # 3. Convert text into numerical features
        text_vector = vectorizer.transform([text])

        # 4. Predict emotion
        prediction = model.predict(text_vector)[0]

        # 5. Get prediction probabilities
        probabilities = model.predict_proba(text_vector)[0]

        # 6. Convert numerical prediction into emotion name
        predicted_emotion = reverse_mapping[int(prediction)]

        # 7. Create probability dictionary
        emotion_probabilities = {
            reverse_mapping[int(class_label)]: round(
                float(probability) * 100, 2
            )
            for class_label, probability in zip(
                model.classes_, probabilities
            )
        }

        # 8. Get confidence score of predicted class
        confidence = round(
            float(probabilities[
                list(model.classes_).index(prediction)
            ]) * 100, 2
        )

        # 9. Return API response
        return {
            "text": text,
            "predicted_emotion": predicted_emotion,
            "confidence": confidence,
            "probabilities": emotion_probabilities,
            "status": "success"
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )



