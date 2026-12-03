from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.config import settings
from app.database import Base, engine
from app.models.user import Membership, Organization, User


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="ExportFlow AI",
    description="AI-powered Export Management Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


@app.get("/")
def home() -> dict[str, str]:
    return {
        "message": "Welcome to ExportFlow AI",
        "status": "running",
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}