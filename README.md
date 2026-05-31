# EdgeFit

EdgeFit is a two-part fitness app:

- a Next.js frontend in [`Edgefit/`](./Edgefit)
- a FastAPI backend in [`backend/`](./backend)

The current implementation is centered on four user-facing flows:

- account creation and sign-in
- a protected dashboard
- two protected AI chat surfaces
- a contact/support form powered by EmailJS

## Current State

This repo now works like this:

- the browser talks to Next.js route handlers under `/api/*`
- those route handlers forward auth and chat requests to FastAPI using `BACKEND_API_URL`
- the login route stores the JWT in an HttpOnly cookie named `edgefit_session`
- protected pages check the cookie through `/api/auth/session`
- the chat experience sends prompts to Groq through FastAPI and stores each exchange in MongoDB
- the contact form sends mail directly from the browser with EmailJS

## Key Files

### Frontend

- [`Edgefit/app/layout.tsx`](./Edgefit/app/layout.tsx) sets the global font, theme provider, and toast container
- [`Edgefit/app/page.tsx`](./Edgefit/app/page.tsx) is the marketing home page
- [`Edgefit/app/login/page.tsx`](./Edgefit/app/login/page.tsx) and [`Edgefit/app/signup/page.tsx`](./Edgefit/app/signup/page.tsx) handle account access
- [`Edgefit/app/dashboard/page.tsx`](./Edgefit/app/dashboard/page.tsx) is the protected landing page after login
- [`Edgefit/app/chat/page.tsx`](./Edgefit/app/chat/page.tsx) and [`Edgefit/app/llm-interaction/page.tsx`](./Edgefit/app/llm-interaction/page.tsx) are the protected AI surfaces
- [`Edgefit/app/contact/page.tsx`](./Edgefit/app/contact/page.tsx) renders the support page and embeds the email form
- [`Edgefit/components/chat/ChatWorkspace.tsx`](./Edgefit/components/chat/ChatWorkspace.tsx) is the shared shell for both AI surfaces
- [`Edgefit/components/ContactForm.tsx`](./Edgefit/components/ContactForm.tsx) submits the support form through EmailJS
- [`Edgefit/lib/auth-client.ts`](./Edgefit/lib/auth-client.ts) wraps the browser calls to `/api/auth/*` and `/api/llm/chat`
- [`Edgefit/lib/use-protected-session.ts`](./Edgefit/lib/use-protected-session.ts) protects authenticated routes

### Backend

- [`backend/main.py`](./backend/main.py) starts FastAPI, enables CORS, and registers the routers
- [`backend/auth.py`](./backend/auth.py) handles registration, login, session lookup, logout, and JWT verification
- [`backend/chatbot.py`](./backend/chatbot.py) sends prompts to Groq and stores the result in MongoDB
- [`backend/database.py`](./backend/database.py) initializes MongoDB and collections
- [`backend/config.py`](./backend/config.py) reads and validates environment variables
- [`backend/utils.py`](./backend/utils.py) hashes passwords and verifies both PBKDF2 and legacy bcrypt hashes

### Data

- [`dailyActivity_merged.csv`](./dailyActivity_merged.csv) is loaded by the backend at startup and summarized for the LLM prompt

## Tech Stack

- Frontend: Next.js 15.2.4, React 19, TypeScript, Tailwind CSS, shadcn/ui, Radix UI, Lucide React, React Hot Toast
- Backend: FastAPI, Pydantic, Motor, PyJWT, Passlib, bcrypt, Pandas, Groq, python-dotenv
- Storage: MongoDB
- External services: Groq for LLM output, EmailJS for the contact form

## Setup

### Prerequisites

- Node.js 18+
- Python 3.8+
- npm
- MongoDB connection string
- Groq API key
- EmailJS credentials for the contact form

### Frontend Environment

[`Edgefit/.env.example`](./Edgefit/.env.example) currently contains:

```env
BACKEND_API_URL=http://localhost:8000
NEXT_PUBLIC_SERVICE_ID=your_emailjs_service_id
NEXT_PUBLIC_TEMPLATE_ID=your_emailjs_template_id
NEXT_PUBLIC_PUBLIC_KEY=your_emailjs_public_key
```

### Backend Environment

[`backend/.env.example`](./backend/.env.example) currently contains:

```env
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ALLOW_ORIGINS=http://localhost:3000
GROQ_API_KEY=your_groq_api_key
HOST=0.0.0.0
JWT_SECRET_KEY=replace_with_a_long_random_secret
MONGODB_DB_NAME=edgefit
MONGODB_URL=your_mongodb_connection_string
PORT=8000
```

### Install and Run

Frontend:

```bash
cd Edgefit
npm install
npm run dev
```

Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

The default local URLs are:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`

## How the App Fits Together

1. A user signs up or logs in through the Next.js pages.
2. The browser sends requests to `/api/auth/*`.
3. The Next.js route handlers forward those requests to FastAPI.
4. The backend creates or verifies JWTs and stores users in MongoDB.
5. The login route sets `edgefit_session` as an HttpOnly cookie.
6. Protected pages use the cookie to call `/api/auth/session` before showing the UI.
7. Chat prompts go through `/api/llm/chat`, which forwards to `/bot/chat/` on FastAPI.
8. FastAPI sends the prompt plus a cached dataset summary to Groq, stores the exchange in MongoDB, and returns the generated text.
9. The contact page sends email directly from the browser with EmailJS.

