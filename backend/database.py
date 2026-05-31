from __future__ import annotations

import logging

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError

from config import get_backend_database_name, get_mongodb_url

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

client = None
db = None
users_collection = None
chat_collection = None


async def init_db() -> None:
    """Initialize database connection and collections."""
    global client, db, users_collection, chat_collection

    mongodb_url = get_mongodb_url()
    database_name = get_backend_database_name()

    logger.info("Connecting to MongoDB database '%s'", database_name)
    client = AsyncIOMotorClient(mongodb_url, serverSelectionTimeoutMS=5000)

    try:
        await client.admin.command("ping")

        db = client[database_name]
        users_collection = db["user_data"]
        chat_collection = db["chat_history"]

        await users_collection.create_index("username", unique=True, name="users_username_unique")
        await users_collection.create_index("email", unique=True, name="users_email_unique")
    except PyMongoError as exc:
        client.close()
        client = None
        db = None
        users_collection = None
        chat_collection = None
        raise RuntimeError(f"Failed to initialize MongoDB: {exc}") from exc

    logger.info("MongoDB connection ready; collections initialized")


def close_db() -> None:
    """Close database connection."""
    global client
    if client:
        client.close()
        logger.info("MongoDB connection closed")
