from fastapi import APIRouter
from .routes import chat, features

api_router = APIRouter()
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(features.router, prefix="/features", tags=["features"])
