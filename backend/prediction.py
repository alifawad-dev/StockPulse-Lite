from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from pathlib import Path
import pandas as pd
import joblib

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parent.parent

model = joblib.load(
    BASE_DIR / "models" / "revenue_model.pkl"
)

features = joblib.load(
    BASE_DIR / "models" / "features.pkl"
)


class PredictionInput(BaseModel):

    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2009)
    lag_1: float
    lag_2: float
    lag_3: float
    previous_quantity: float


@router.post("/api/predict")
def predict_revenue(data: PredictionInput):

    input_data = pd.DataFrame([
        data.model_dump()
    ])

    prediction = model.predict(
        input_data[features]
    )

    return {
        "model": "Random Forest",
        "predicted_revenue": round(float(prediction[0]), 2),
        "currency": "GBP"
    }