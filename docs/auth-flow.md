# Auth Flow

## Current State

EdgeFit uses a JWT-based auth flow backed by MongoDB users.

The important part of the current implementation is that the browser never stores or reads the JWT directly. The login route handler stores it in an HttpOnly cookie named `edgefit_session`, and protected pages use `/api/auth/session` to check that cookie.

## End-to-End Flow

1. The user fills out the signup form in [`Edgefit/app/signup/page.tsx`](../Edgefit/app/signup/page.tsx).
2. The browser sends `POST /api/auth/register`.
3. The route handler forwards the payload to FastAPI at `POST /auth/register`.
4. FastAPI validates `username`, `email`, `full_name`, and `password`, hashes the password, and stores the user in MongoDB.
5. The user signs in through [`Edgefit/app/login/page.tsx`](../Edgefit/app/login/page.tsx).
6. The browser sends `POST /api/auth/login`.
7. The route handler forwards the credentials to `POST /auth/login`.
8. FastAPI verifies the password and returns a JWT plus a user profile.
9. The route handler stores the JWT in the `edgefit_session` cookie and returns only the user profile to the browser.
10. Protected pages call `GET /api/auth/session` on mount.
11. If the cookie is missing or invalid, the app redirects to `/login`.
12. Logout calls `POST /api/auth/logout`, revokes the current token version, and clears the cookie.

## Backend Auth Model

[`backend/auth.py`](../backend/auth.py) defines the user schema and token rules:

```py
class RegisterUser(BaseModel):
    username: str
    email: str
    full_name: str
    password: str
```

```py
TOKEN_VERSION_CLAIM = "tv"

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
```

The JWT payload stores:

- `sub`: the username
- `tv`: the token version
- `exp`: the expiry timestamp

That token version is what makes logout revocation work. When a user logs out, the backend increments the stored `token_version` in MongoDB. Any JWT with an older `tv` claim is rejected later by `verify_token`.

## Register

`POST /auth/register` currently expects:

```json
{
  "username": "string",
  "email": "string",
  "full_name": "string",
  "password": "string"
}
```

Validation happens in the backend, not just the browser:

- `username` must be present and at least 3 characters long
- `email` must match the backend email regex
- `full_name` must be present
- `password` must be at least 6 characters long

The backend stores:

- `username`
- `email`
- `full_name`
- a PBKDF2 password hash
- `token_version: 0`
- `created_at`

Legacy bcrypt hashes are still supported by [`backend/utils.py`](../backend/utils.py):

```py
def verify_password(plain_password: str, hashed_password: str) -> bool:
    if hashed_password.startswith(LEGACY_BCRYPT_PREFIXES):
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    return pbkdf2_sha256.verify(plain_password, hashed_password)
```

## Login

`POST /auth/login` expects:

```json
{
  "username": "string",
  "password": "string"
}
```

The backend returns:

```json
{
  "access_token": "jwt",
  "token_type": "bearer",
  "user": {
    "username": "string",
    "email": "string",
    "full_name": "string"
  }
}
```

The route handler at [`Edgefit/app/api/auth/login/route.ts`](../Edgefit/app/api/auth/login/route.ts) takes the `access_token` and stores it in the cookie:

```ts
if (backendResponse.payload.access_token) {
  response.cookies.set(AUTH_COOKIE_NAME, backendResponse.payload.access_token, getAuthCookieOptions())
}
```

## Session Check

`GET /api/auth/session` is the browser-facing session lookup.

It:

- reads the `edgefit_session` cookie
- forwards `Authorization: Bearer <token>` to `GET /auth/me`
- returns the backend user profile back to the browser

If the cookie is missing, it returns `401 { detail: "Not authenticated" }`.

Protected pages use [`Edgefit/lib/use-protected-session.ts`](../Edgefit/lib/use-protected-session.ts):

```ts
useEffect(() => {
  verifySession()
}, [verifySession])
```

If the session request fails with an auth error, the hook redirects to `/login`.

## Logout

`POST /api/auth/logout` does two things:

1. it forwards the bearer token to `POST /auth/logout`
2. it clears the `edgefit_session` cookie regardless of whether the backend call succeeds

On the backend, logout increments `token_version`:

```py
update_result = await database.users_collection.update_one(
    {"username": username},
    {"$inc": {"token_version": 1}},
)
```

That means older JWTs stop working after a successful logout.

## Security Notes

- Password hashing uses PBKDF2 for new accounts.
- Legacy bcrypt verification still works for older stored users.
- JWT signing depends on `JWT_SECRET_KEY`.
- Token expiry depends on `ACCESS_TOKEN_EXPIRE_MINUTES`.
- The cookie is HttpOnly and `sameSite="lax"`, so browser JavaScript cannot read it.
- There is no refresh token flow in the current codebase.
