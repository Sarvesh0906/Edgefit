# EdgeFit Architecture

## Overview

EdgeFit currently has two runtime pieces:

| Layer | Path | Responsibility |
| --- | --- | --- |
| Frontend | [`Edgefit/`](../Edgefit) | Next.js UI, browser session cookie handling, route handlers, and contact form UX |
| Backend | [`backend/`](../backend) | FastAPI auth, JWT verification, MongoDB persistence, and Groq-backed chat generation |

The browser does not talk to FastAPI directly for auth or chat. Instead, the browser uses same-origin Next.js route handlers under `/api/*`, and those handlers forward requests to FastAPI with `BACKEND_API_URL`.

## Current State

The live app is organized around these flows:

- public marketing home page
- signup and login
- protected dashboard
- protected chat workspace
- protected LLM interaction page
- contact page with EmailJS

The frontend keeps the JWT in an HttpOnly cookie named `edgefit_session`. Protected pages verify that cookie through `/api/auth/session` before rendering their content.

The backend currently:

- issues and verifies JWTs
- revokes old tokens with a `token_version` counter
- stores users in MongoDB
- stores chat history in MongoDB
- loads `dailyActivity_merged.csv` during startup and injects a dataset summary into the LLM prompt

## Request Graph

```mermaid
graph TD
  Browser[Browser] --> Next[Next.js app in Edgefit/]
  Browser -->|EmailJS| EmailJS[EmailJS]
  Next -->|/api/auth/register| RH[Route handlers]
  Next -->|/api/auth/login| RH
  Next -->|/api/auth/session| RH
  Next -->|/api/auth/logout| RH
  Next -->|/api/llm/chat| RH
  RH -->|BACKEND_API_URL| FastAPI[FastAPI backend]
  FastAPI -->|JWT + auth checks| Auth[backend/auth.py]
  FastAPI -->|MongoDB| Mongo[(MongoDB)]
  FastAPI -->|Groq SDK| Groq[(Groq API)]
  FastAPI -->|dailyActivity_merged.csv| CSV[(Dataset summary)]
  RH --> Browser
  FastAPI --> RH
  Browser --> UI[Dashboard / Chat / LLM Interface]
```

## Frontend Boundaries

The Next.js app is responsible for:

- rendering all user-facing pages
- collecting credentials and prompts in client components
- storing the session token only as an HttpOnly cookie on the Next.js origin
- routing protected users away from authenticated pages when the session is missing
- forwarding browser requests to the backend route handlers
- formatting chat output for display
- sending contact messages directly to EmailJS

The route handlers are intentionally thin. For example, the login route forwards credentials to FastAPI and only exposes the user profile back to the browser:

```ts
const backendResponse = await forwardJsonRequest<{
  access_token?: string
  token_type?: string
  user?: { username?: string; email?: string; full_name?: string }
}>("/auth/login", {
  method: "POST",
  body: JSON.stringify(credentials),
})

if (backendResponse.payload.access_token) {
  response.cookies.set(AUTH_COOKIE_NAME, backendResponse.payload.access_token, getAuthCookieOptions())
}
```

## Backend Boundaries

The FastAPI app is responsible for:

- validating environment variables
- initializing MongoDB
- registering the auth and chatbot routers
- creating and verifying JWTs
- revoking old JWTs by incrementing `token_version`
- generating chat responses through Groq
- persisting chat history

## Current Data Flow

### Authentication

1. The user submits the signup or login form in the browser.
2. The frontend calls `/api/auth/register` or `/api/auth/login`.
3. The route handler forwards the request to FastAPI.
4. FastAPI stores or checks the user in MongoDB.
5. Login returns a JWT, and the route handler stores it in `edgefit_session`.
6. Protected pages call `/api/auth/session` to verify the cookie before rendering.
7. Logout calls `/api/auth/logout`, which revokes the token version and clears the cookie.

### Chat and LLM

1. The user enters a prompt in `/chat` or `/llm-interaction`.
2. The page calls `sendPrompt()` from [`Edgefit/lib/auth-client.ts`](../Edgefit/lib/auth-client.ts).
3. The route handler forwards the request to `/bot/chat/` on FastAPI.
4. FastAPI verifies the JWT, loads the dataset summary, and sends the prompt to Groq.
5. The generated response is saved in MongoDB and returned as JSON.
6. The frontend appends the response to local React state and renders it.

### Contact

1. The user fills out the support form on `/contact`.
2. [`Edgefit/components/ContactForm.tsx`](../Edgefit/components/ContactForm.tsx) sends the form to EmailJS.
3. No backend API call is involved in this flow.
