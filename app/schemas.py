
from pydantic import BaseModel, Field
from typing import Dict


class EmotionRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=5000
    )


class EmotionResponse(BaseModel):
    text: str
    predicted_emotion: str
    confidence: float
    probabilities: Dict[str, float]
    status: str
