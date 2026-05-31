from __future__ import annotations

import re
from datetime import datetime, timedelta

import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pymongo.errors import DuplicateKeyError
from pydantic import BaseModel

import database
from config import get_access_token_expire_minutes, get_jwt_secret_key
from utils import hash_password, verify_password

router = APIRouter()

EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

SECRET_KEY = get_jwt_secret_key()
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = get_access_token_expire_minutes()
TOKEN_VERSION_CLAIM = "tv"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")


class RegisterUser(BaseModel):
    username: str
    email: str
    full_name: str
    password: str


class LoginUser(BaseModel):
    username: str
    password: str


def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def _get_token_version(user_document: dict | None) -> int:
    if not user_document:
        return 0

    raw_value = user_document.get("token_version", 0)
    try:
        return int(raw_value)
    except (TypeError, ValueError):
        return 0


async def verify_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if not username:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

        token_version = payload.get(TOKEN_VERSION_CLAIM, 0)
        try:
            token_version = int(token_version)
        except (TypeError, ValueError):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

        db_user = await database.users_collection.find_one({"username": username}, {"token_version": 1})
        if not db_user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

        current_version = _get_token_version(db_user)
        if token_version != current_version:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token revoked")

        return {"sub": username, TOKEN_VERSION_CLAIM: current_version}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


async def authenticate_user(username: str, password: str):
    user = await database.users_collection.find_one({"username": username})
    if not user or not verify_password(password, user["password"]):
        return None
    return user


@router.post("/register")
async def register_user(user: RegisterUser):
    normalized_username = user.username.strip()
    normalized_email = user.email.strip().lower()
    normalized_full_name = user.full_name.strip()

    if not normalized_username:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username is required")
    if len(normalized_username) < 3:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username must be at least 3 characters")
    if not EMAIL_PATTERN.match(normalized_email):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email is invalid")
    if not normalized_full_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Full name is required")
    if len(user.password) < 6:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password must be at least 6 characters")

    existing_user = await database.users_collection.find_one(
        {"$or": [{"username": normalized_username}, {"email": normalized_email}]}
    )
    if existing_user:
        if existing_user.get("username") == normalized_username:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    try:
        hashed_password = hash_password(user.password)
        await database.users_collection.insert_one(
            {
                "username": normalized_username,
                "email": normalized_email,
                "full_name": normalized_full_name,
                "password": hashed_password,
                "token_version": 0,
                "created_at": datetime.utcnow(),
            }
        )
    except DuplicateKeyError:
        duplicate_username = await database.users_collection.find_one({"username": normalized_username})
        if duplicate_username:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    return {"message": "User registered successfully"}


@router.post("/login")
async def login_user(user: LoginUser):
    normalized_username = user.username.strip()
    db_user = await database.users_collection.find_one({"username": normalized_username})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(
        data={
            "sub": normalized_username,
            TOKEN_VERSION_CLAIM: _get_token_version(db_user),
        }
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": db_user.get("username"),
            "email": db_user.get("email"),
            "full_name": db_user.get("full_name"),
        },
    }


@router.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    db_user = await authenticate_user(form_data.username, form_data.password)
    if not db_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")

    access_token = create_access_token(
        data={
            "sub": db_user["username"],
            TOKEN_VERSION_CLAIM: _get_token_version(db_user),
        }
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me")
async def read_current_user(user: dict = Depends(verify_token)):
    db_user = await database.users_collection.find_one({"username": user["sub"]})
    if not db_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return {
        "username": db_user.get("username"),
        "email": db_user.get("email"),
        "full_name": db_user.get("full_name"),
    }


@router.post("/logout")
async def logout_current_user(user: dict = Depends(verify_token)):
    username = user["sub"]
    update_result = await database.users_collection.update_one(
        {"username": username},
        {"$inc": {"token_version": 1}},
    )

    if update_result.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return {"message": "Logged out"}
