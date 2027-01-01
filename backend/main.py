from fastapi import FastAPI
from backend.analytics import router as analytics_router
from fastapi.middleware.cors import CORSMiddleware
from backend.prediction import router as prediction_router
from backend.rag import router as rag_router

app = FastAPI(
    title="StockPulse Lite API",
    description="Small Business Sales Intelligence System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "StockPulse Lite API is running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy"
    }
app.include_router(analytics_router, tags=["Analytics"])

app.include_router(
    prediction_router,
    tags=["Machine Learning"]
)

app.include_router(
    rag_router,
    tags=["AI Assistant"]
)