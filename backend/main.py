"""FastAPI entrypoint for EdgeFit."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import database
from auth import router as auth_router
from chatbot import router as chatbot_router
from config import get_cors_allow_origins, get_host, get_port


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for FastAPI application."""
    await database.init_db()
    yield
    database.close_db()


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_allow_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Authorization"],
)

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(chatbot_router, prefix="/bot", tags=["Chatbot"])

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host=get_host(),
        port=get_port(),
    )
