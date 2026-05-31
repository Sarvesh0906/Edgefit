# API Contract

## Current State

The browser-facing API lives under Next.js route handlers in [`Edgefit/app/api`](../Edgefit/app/api). Those handlers forward requests to FastAPI using [`Edgefit/lib/server/backend.ts`](../Edgefit/lib/server/backend.ts).

The browser does not talk to FastAPI directly for auth or chat. It talks to `/api/auth/*` and `/api/llm/chat` on the Next.js origin.


## Browser-Facing Route Handlers

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | `{ username, email, full_name, password }` | `{ message }` |
| `POST` | `/api/auth/login` | `{ username, password }` | `{ message, user }` and HttpOnly cookie |
| `GET` | `/api/auth/session` | none | `{ username, email, full_name }` |
| `POST` | `/api/auth/logout` | none | `{ message }` and cleared cookie |
| `POST` | `/api/llm/chat` | `{ prompt }` | `{ response }` |

## Backend API

| Method | Path | Auth | Request | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/register` | No | `{ username, email, full_name, password }` | `{ message }` |
| `POST` | `/auth/login` | No | `{ username, password }` | `{ access_token, token_type, user }` |
| `POST` | `/auth/token` | No | OAuth2 form data | `{ access_token, token_type }` |
| `GET` | `/auth/me` | Bearer token required | none | `{ username, email, full_name }` |
| `POST` | `/auth/logout` | Bearer token required | none | `{ message }` |
| `POST` | `/bot/chat/` | Bearer token required | `{ prompt }` | `{ response }` |
