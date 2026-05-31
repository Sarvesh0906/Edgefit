# How the Backend Works With the Custom LLM

## Current State

The backend is a FastAPI service that:

- loads configuration from environment variables
- initializes MongoDB on startup
- issues and verifies JWTs
- exposes `/auth/me` for session checks
- loads `dailyActivity_merged.csv`
- injects a dataset summary into each Groq prompt
- stores each prompt/response pair in MongoDB

## Startup and Wiring

`backend/main.py` creates the FastAPI app, initializes MongoDB during lifespan startup, and registers two routers:

```py
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(chatbot_router, prefix="/bot", tags=["Chatbot"])
```

It also enables CORS from the env-driven allowlist:

```py
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_allow_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Authorization"],
)
```

The backend fails fast if required configuration is missing. That is intentional: the app should not boot with a broken database, missing API key, or missing JWT secret.

## Configuration

[`backend/config.py`](../backend/config.py) currently requires these variables:

- `HOST`
- `PORT`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `MONGODB_DB_NAME`
- `MONGODB_URL`
- `CORS_ALLOW_ORIGINS`
- `GROQ_API_KEY`
- `JWT_SECRET_KEY`

Representative code:

```py
@lru_cache(maxsize=1)
def get_groq_api_key() -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY environment variable is not set")
    return _normalize(api_key)
```

## Database Layer

[`backend/database.py`](../backend/database.py) uses Motor to connect to MongoDB and exposes two collections:

- `users_collection` -> MongoDB collection `user_data`
- `chat_collection` -> MongoDB collection `chat_history`

It also creates unique indexes on `username` and `email`.

Representative code:

```py
users_collection = db["user_data"]
chat_collection = db["chat_history"]

await users_collection.create_index("username", unique=True, name="users_username_unique")
await users_collection.create_index("email", unique=True, name="users_email_unique")
```

If MongoDB cannot be reached during startup, the backend closes the client and raises a runtime error.

## Auth Layer

[`backend/auth.py`](../backend/auth.py) owns the JWT lifecycle.

### Token Creation

```py
TOKEN_VERSION_CLAIM = "tv"

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
```

### Token Verification

```py
async def verify_token(token: str = Depends(oauth2_scheme)):
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    username: str = payload.get("sub")
    token_version = payload.get(TOKEN_VERSION_CLAIM, 0)
    ...
    if token_version != current_version:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token revoked")
```

The current token rules are:

- the subject is the username
- the `tv` claim stores the token version
- the JWT expires after `ACCESS_TOKEN_EXPIRE_MINUTES`
- logout revokes older JWTs by incrementing the stored token version

### Auth Endpoints

- `POST /auth/register` stores a new user in MongoDB
- `POST /auth/login` returns a bearer token plus user data
- `POST /auth/token` supports OAuth2 password flow clients
- `GET /auth/me` returns the current user profile after JWT verification
- `POST /auth/logout` increments `token_version`

## Chat and LLM Flow

[`backend/chatbot.py`](../backend/chatbot.py) is the custom LLM integration point.

The dataset path is resolved from the module location, so the backend expects `dailyActivity_merged.csv` at the repository root:

```py
DATASET_PATH = Path(__file__).resolve().parent.parent / "dailyActivity_merged.csv"
```

The file is loaded during import:

```py
DATASET_FRAME = _load_dataset()
```

That means startup will fail if the CSV is missing or unreadable.

The dataset summary is cached with `lru_cache`:

```py
@lru_cache(maxsize=1)
def get_dataset_summary() -> str:
    return DATASET_FRAME.describe().to_string()
```

### Prompt Shape

Each chat request sends a system instruction plus the cached dataset summary and the user prompt:

```py
messages=[
    {
        "role": "system",
        "content": "You are a helpful AI fitness assistant. Be concise and goal-focused. Avoid unnecessary dataset analysis unless explicitly asked.",
    },
    {"role": "user", "content": f"Dataset Information:\n{get_dataset_summary()}\n{prompt}"},
]
```

### Model Choice

The backend currently uses Groq's `llama-3.3-70b-versatile` model and caps the response with `max_tokens=500`.

### Persistence

After Groq returns a response, the backend stores the prompt and generated answer in MongoDB:

```py
await database.chat_collection.insert_one(
    {
        "username": username,
        "prompt": prompt,
        "response": generated_text,
        "timestamp": datetime.utcnow(),
    }
)
```

Then it returns:

```json
{
  "response": "..."
}
```

## Error Handling

The backend maps common failure cases to HTTP errors:

- empty prompt -> `400 Prompt is required`
- missing or invalid token -> `401`
- Groq connection or rate limit failures -> `503 LLM service is temporarily unavailable`
- invalid Groq responses -> `502`
- MongoDB persistence failure -> `503 Failed to persist chat history`

That mapping is important because the Next.js route handler simply forwards the backend response to the browser.

## Limitations and Tradeoffs

- The dataset summary is cached in memory, so changes to `dailyActivity_merged.csv` require a backend restart.
- The current flow is request/response only; there is no streaming.
- Chat history is persisted, but the frontend does not load it back from MongoDB on page refresh.
- The backend still exposes `/auth/token` for non-Next.js clients, but the current browser app does not use it.
