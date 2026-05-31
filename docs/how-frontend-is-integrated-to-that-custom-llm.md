# How the Frontend Reaches the Custom LLM Flow

## Current State

The frontend does not call Groq directly. It sends prompts to the Next.js route handler at `/api/llm/chat`, which forwards the request to FastAPI and returns the generated text.

The two current entry points are:

- [`Edgefit/app/chat/page.tsx`](../Edgefit/app/chat/page.tsx)
- [`Edgefit/app/llm-interaction/page.tsx`](../Edgefit/app/llm-interaction/page.tsx)

Both pages:

- are client components
- use [`Edgefit/lib/use-protected-session.ts`](../Edgefit/lib/use-protected-session.ts) to verify the cookie on mount
- redirect unauthenticated users to `/login`
- render through the shared [`Edgefit/components/chat/ChatWorkspace.tsx`](../Edgefit/components/chat/ChatWorkspace.tsx)
- submit prompts with [`Edgefit/lib/auth-client.ts`](../Edgefit/lib/auth-client.ts)

## Request Flow

1. The user enters a prompt.
2. The page adds the user message to local React state.
3. The page calls `sendPrompt()` from [`Edgefit/lib/auth-client.ts`](../Edgefit/lib/auth-client.ts).
4. That helper sends `POST /api/llm/chat`.
5. The route handler reads the `edgefit_session` cookie and forwards `Authorization: Bearer <token>` to `POST /bot/chat/`.
6. FastAPI verifies the token, calls Groq, stores the exchange in MongoDB, and returns `{ response: string }`.
7. The page appends the returned text to the visible conversation.

## Shared Workspace Shell

[`Edgefit/components/chat/ChatWorkspace.tsx`](../Edgefit/components/chat/ChatWorkspace.tsx) is the shared shell for both AI pages.

It provides:

- a desktop sidebar
- a mobile slide-over menu
- the top header with the page title and subtitle
- the message list
- the composer slot passed as `children`

It also does a lightweight formatting pass for assistant messages:

- splits text on newline characters
- detects numbered list lines with a regex
- bolds any text wrapped in `**`

Representative code:

```tsx
function renderRichText(content: string) {
  return content.split("\n").map((paragraph, index) => {
    const listItemMatch = paragraph.match(/^(\d+)\.\s+(.+)$/)
    if (listItemMatch) {
      return (
        <div key={index} className="flex gap-2">
          <span className="font-semibold text-brand-green">{listItemMatch[1]}.</span>
          <p className="text-gray-700">{listItemMatch[2]}</p>
        </div>
      )
    }
```

That means backend responses should stay reasonably plain. The UI is not a full markdown renderer.

## `app/chat/page.tsx`

This is the main chat experience.

Behavior:

- starts with a welcome message in the chat log
- uses a single-line `Input` for the composer
- keeps the current draft in `input`
- pushes user and bot messages into local React state
- redirects to `/login` if the session check fails with an auth error

Representative code:

```tsx
const botReply = await sendPrompt(trimmedInput)

setMessages((prev) => [
  ...prev,
  {
    id: createStableId("bot"),
    content: botReply,
    sender: "bot",
    timestamp: new Date(),
  },
])
```

The page also passes a primary navigation target into `ChatWorkspace` so the sidebar can switch to the other AI surface:

- current page: `/chat`
- primary navigation: `/llm-interaction`

## `app/llm-interaction/page.tsx`

This page uses the same backend path but a different composer UX.

Behavior:

- starts with an empty conversation
- uses a multi-line `Textarea`
- labels the action as `Generate`
- switches the shared sidebar navigation back to `/chat`

Representative code:

```tsx
const response = await sendPrompt(trimmedPrompt)
setMessages((prev) => [
  ...prev,
  {
    id: createStableId("bot"),
    content: response,
    sender: "bot",
    timestamp: new Date(),
  },
])
```

## State Flow

Both pages keep the conversation in React state:

- `messages` stores the visible conversation
- `isLoading` controls the submit button and the in-progress spinner
- `isInitialLoading` comes from the protected session hook
- `sessionError` shows `SessionStatus` if the session check fails for a non-auth reason

The error path is important:

- auth errors redirect to `/login`
- non-auth network or backend errors are shown as bot-style error messages in the conversation

## Files Involved

| File | Role |
| --- | --- |
| [`Edgefit/app/chat/page.tsx`](../Edgefit/app/chat/page.tsx) | Main chat page with single-line composer |
| [`Edgefit/app/llm-interaction/page.tsx`](../Edgefit/app/llm-interaction/page.tsx) | Alternative AI page with textarea composer |
| [`Edgefit/components/chat/ChatWorkspace.tsx`](../Edgefit/components/chat/ChatWorkspace.tsx) | Shared sidebar, header, message renderer, and composer slot |
| [`Edgefit/lib/auth-client.ts`](../Edgefit/lib/auth-client.ts) | Browser helper for `/api/llm/chat` |
| [`Edgefit/lib/use-protected-session.ts`](../Edgefit/lib/use-protected-session.ts) | Session gate for protected pages |
| [`Edgefit/app/api/llm/chat/route.ts`](../Edgefit/app/api/llm/chat/route.ts) | Next.js proxy to the backend chat endpoint |
| [`backend/chatbot.py`](../backend/chatbot.py) | Groq integration and MongoDB persistence |

## Limitations and Tradeoffs

- There is no streaming response in the current implementation.
- The frontend expects plain text with light formatting, not structured markdown or HTML.
- If the backend returns an auth error, the user is redirected instead of seeing an inline message.
- The chat history shown in the UI is local to the current page session; it is not loaded from MongoDB on page refresh.
