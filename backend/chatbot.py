from __future__ import annotations

from datetime import datetime
from functools import lru_cache
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from groq import APIConnectionError, APIError, APIStatusError, APITimeoutError, Groq, RateLimitError
from pymongo.errors import PyMongoError
from pydantic import BaseModel

import database
from auth import verify_token
from config import get_groq_api_key

router = APIRouter()

DATASET_PATH = Path(__file__).resolve().parent.parent / "dailyActivity_merged.csv"


class QueryRequest(BaseModel):
    prompt: str


def _load_dataset() -> pd.DataFrame:
    if not DATASET_PATH.exists():
        raise RuntimeError(f"Required dataset not found at {DATASET_PATH}")

    try:
        return pd.read_csv(DATASET_PATH)
    except (OSError, ValueError, UnicodeDecodeError, pd.errors.ParserError) as exc:
        raise RuntimeError(f"Failed to read dataset at {DATASET_PATH}: {exc}") from exc


DATASET_FRAME = _load_dataset()


@lru_cache(maxsize=1)
def get_dataset_summary() -> str:
    return DATASET_FRAME.describe().to_string()


client = Groq(api_key=get_groq_api_key())


def _raise_llm_service_error(exc: Exception) -> None:
    if isinstance(exc, (APIConnectionError, APITimeoutError, RateLimitError)):
        raise HTTPException(status_code=503, detail="LLM service is temporarily unavailable") from exc

    if isinstance(exc, APIStatusError):
        status_code = getattr(exc, "status_code", None)
        if status_code == 429:
            raise HTTPException(status_code=503, detail="LLM service is temporarily unavailable") from exc
        raise HTTPException(status_code=502, detail="LLM service returned an invalid response") from exc

    if isinstance(exc, APIError):
        raise HTTPException(status_code=502, detail="LLM service request failed") from exc

    raise HTTPException(status_code=502, detail="Failed to contact LLM service") from exc


@router.post("/chat/")
async def generate_saas_component(request: QueryRequest, user: dict = Depends(verify_token)):
    """Secure Chat API - Requires authentication."""

    username = user["sub"]
    prompt = request.prompt.strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt is required")

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful AI fitness assistant. Be concise and goal-focused. Avoid unnecessary dataset analysis unless explicitly asked.",
                },
                {"role": "user", "content": f"Dataset Information:\n{get_dataset_summary()}\n{prompt}"},
            ],
            max_tokens=500,
        )
    except HTTPException:
        raise
    except Exception as exc:
        _raise_llm_service_error(exc)

    try:
        generated_text = response.choices[0].message.content or ""
    except (AttributeError, IndexError, TypeError) as exc:
        raise HTTPException(status_code=502, detail="LLM service returned an invalid response") from exc
    if not generated_text.strip():
        raise HTTPException(status_code=502, detail="LLM returned an empty response")

    try:
        await database.chat_collection.insert_one(
            {
                "username": username,
                "prompt": prompt,
                "response": generated_text,
                "timestamp": datetime.utcnow(),
            }
        )
    except PyMongoError as exc:
        raise HTTPException(status_code=503, detail="Failed to persist chat history") from exc

    return {"response": generated_text}
