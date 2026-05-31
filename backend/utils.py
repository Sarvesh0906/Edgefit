from __future__ import annotations

import bcrypt
from passlib.hash import pbkdf2_sha256

LEGACY_BCRYPT_PREFIXES = ("$2a$", "$2b$", "$2y$")


def hash_password(password: str) -> str:
    """Hashes a password using a length-safe KDF."""
    return pbkdf2_sha256.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a password against a PBKDF2 hash and supports legacy bcrypt hashes."""
    if not isinstance(hashed_password, str) or not hashed_password:
        return False

    if hashed_password.startswith(LEGACY_BCRYPT_PREFIXES):
        try:
            return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
        except (ValueError, TypeError):
            return False

    try:
        return pbkdf2_sha256.verify(plain_password, hashed_password)
    except (TypeError, ValueError):
        return False
