from __future__ import annotations

import os
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


def _normalize(value: str) -> str:
    return value.strip()


def _parse_list(value: str | None) -> list[str]:
    if not value:
        return []
    return [_normalize(item) for item in value.split(",") if item.strip()]


@lru_cache(maxsize=1)
def get_host() -> str:
    return _normalize(os.getenv("HOST", "0.0.0.0"))


@lru_cache(maxsize=1)
def get_port() -> int:
    raw_port = os.getenv("PORT", "8000")
    try:
        return int(raw_port)
    except ValueError as exc:
        raise RuntimeError(f"Invalid PORT value: {raw_port!r}") from exc


@lru_cache(maxsize=1)
def get_access_token_expire_minutes() -> int:
    raw_value = os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
    try:
        minutes = int(raw_value)
    except ValueError as exc:
        raise RuntimeError(f"Invalid ACCESS_TOKEN_EXPIRE_MINUTES value: {raw_value!r}") from exc

    if minutes <= 0:
        raise RuntimeError("ACCESS_TOKEN_EXPIRE_MINUTES must be greater than 0")
    return minutes


@lru_cache(maxsize=1)
def get_backend_database_name() -> str:
    database_name = os.getenv("MONGODB_DB_NAME")
    if not database_name:
        raise RuntimeError("MONGODB_DB_NAME must be configured")
    return _normalize(database_name)


@lru_cache(maxsize=1)
def get_mongodb_url() -> str:
    mongodb_url = os.getenv("MONGODB_URL")
    if not mongodb_url:
        raise RuntimeError("MONGODB_URL must be configured")
    return _normalize(mongodb_url)


@lru_cache(maxsize=1)
def get_cors_allow_origins() -> list[str]:
    allow_origins = _parse_list(os.getenv("CORS_ALLOW_ORIGINS"))
    if allow_origins:
        return allow_origins

    raise RuntimeError("CORS_ALLOW_ORIGINS must be configured")


@lru_cache(maxsize=1)
def get_groq_api_key() -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY environment variable is not set")
    return _normalize(api_key)


@lru_cache(maxsize=1)
def get_jwt_secret_key() -> str:
    secret_key = os.getenv("JWT_SECRET_KEY")
    if not secret_key:
        raise RuntimeError("JWT_SECRET_KEY environment variable is not set")
    return _normalize(secret_key)
