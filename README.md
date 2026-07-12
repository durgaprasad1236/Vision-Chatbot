# Vision – AI Conversational Assistant

**Think. Learn. Assist.**

A modern, full-stack AI conversational assistant built with React, Express.js, and SQLite. Conversations are powered by Groq's lightning-fast AI models with full markdown rendering, code syntax highlighting, and persistent conversation history.

---

## Features

- **Chat Interface** — Clean, responsive design with glassmorphism styling
- **Conversation History** — Create, continue, rename, search, and delete conversations
- **Session Persistence** — UUID-based sessions stored in localStorage (no login required)
- **AI Responses** — Powered by Groq API with configurable models
- **Markdown Rendering** — Full markdown support including code blocks with syntax highlighting
- **Copy Messages** — One-click copy for AI responses and code blocks
- **Auto-Scroll** — Smart scrolling that respects user position
- **Typing Indicator** — Animated dots while waiting for AI response
- **Toast Notifications** — Feedback for actions (create, rename, delete, errors)
- **Dark Theme** — Professional dark UI with custom color palette
- **Mobile Responsive** — Collapsible sidebar with slide-in overlay
- **Rate Limiting** — Protects the API from abuse
- **Error Handling** — Graceful error messages for all failure scenarios

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 6, Tailwind CSS 3 |
| Backend | Node.js, Express.js |
| Database | SQLite (via sql.js) |
| AI Provider | Groq API |
| Icons | Lucide React |
| Markdown | react-markdown, remark-gfm, react-syntax-highlighter |
| HTTP Client | Axios |
| Security | helmet, cors, compression, express-rate-limit |

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Frontend (React)                   │
│  ┌──────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │ Sidebar  │  │ ChatWindow │  │     Navbar       │  │
│  │          │  │  Messages  │  └──────────────────┘  │
│  │  Search  │  │  Loading   │                        │
│  │  Rename  │  │  Input     │  ┌──────────────────┐  │
│  │  Delete  │  │  Empty     │  │     Toast        │  │
│  └──────────┘  └────────────┘  └──────────────────┘  │
│         │              │                              │
│         └──────┬───────┘                              │
│           api.js (Axios)                              │
└────────────────┬─────────────────────────────────────┘
                 │ HTTP /api/*
┌────────────────┴─────────────────────────────────────┐
│                  Backend (Express.js)                  │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Middleware: helmet → cors → compression →      │  │
│  │  morgan → json → rate-limit                     │  │
│  └─────────────────────────────────────────────────┘  │
│  Routes → Validators → Controllers → Services        │
│                    │                    │              │
│              ┌─────┴─────┐      ┌──────┴──────┐      │
│              │  Models   │      │  Groq API   │      │
│              └─────┬─────┘      └──────────────┘      │
│                    │                                   │
│              ┌─────┴─────┐                             │
│              │  SQLite   │                             │
│              └───────────┘                             │
└───────────────────────────────────────────────────────┘
```

---

## Folder Structure

```
chatbot-app/
├── client/                     # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ChatInput.jsx   # Message input with auto-resize
│   │   │   ├── ChatWindow.jsx  # Main chat area
│   │   │   ├── EmptyState.jsx  # Welcome screen with starter prompts
│   │   │   ├── Loading.jsx     # Typing indicator animation
│   │   │   ├── Message.jsx     # Message bubble with markdown
│   │   │   ├── Navbar.jsx      # Top navigation bar
│   │   │   ├── Sidebar.jsx     # Conversation list with search
│   │   │   └── Toast.jsx       # Notification system
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── useAutoScroll.js
│   │   │   ├── useChat.js
│   │   │   ├── useConversations.js
│   │   │   └── useToast.js
│   │   ├── pages/              # Page components
│   │   │   └── ChatPage.jsx
│   │   ├── services/           # API client
│   │   │   └── api.js
│   │   ├── utils/              # Utility functions
│   │   │   └── session.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── server/                     # Backend (Express.js)
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   │   └── env.js
│   │   ├── controllers/        # Route handlers
│   │   │   └── chatController.js
│   │   ├── database/           # Database connection & setup
│   │   │   └── connection.js
│   │   ├── middleware/         # Express middleware
│   │   │   ├── errorHandler.js
│   │   │   └── rateLimiter.js
│   │   ├── models/             # Data access layer
│   │   │   ├── Conversation.js
│   │   │   └── Message.js
│   │   ├── routes/             # API route definitions
│   │   │   └── chatRoutes.js
│   │   ├── services/           # Business logic
│   │   │   ├── chatService.js
│   │   │   └── groqService.js
│   │   ├── utils/              # Shared utilities
│   │   │   ├── apiResponse.js
│   │   │   ├── AppError.js
│   │   │   └── generateTitle.js
│   │   ├── validators/         # Request validation
│   │   │   └── chatValidators.js
│   │   └── app.js              # Express app factory
│   ├── server.js               # Entry point
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## API Documentation

### Endpoints

#### `POST /api/chat`
Send a message and receive an AI response.

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "conversationId": "uuid-string",
  "message": "Hello, how are you?"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully.",
  "data": {
    "conversation": { "id": "...", "title": "...", "updated_at": "..." },
    "userMessage": { "id": "...", "role": "user", "content": "..." },
    "aiMessage": { "id": "...", "role": "assistant", "content": "..." }
  }
}
```

---

#### `POST /api/new-chat`
Create a new empty conversation.

**Request Body:**
```json
{ "sessionId": "uuid-string" }
```

---

#### `GET /api/conversations?sessionId=uuid`
List all conversations for a session. Supports `?search=query` for filtering.

---

#### `GET /api/conversations/:id?sessionId=uuid`
Get a single conversation with all its messages.

---

#### `PATCH /api/conversations/:id`
Rename a conversation.

**Request Body:**
```json
{ "sessionId": "uuid-string", "title": "New Title" }
```

---

#### `DELETE /api/conversations/:id?sessionId=uuid`
Delete a conversation and all its messages.

---

## Installation

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- A **Groq** API key ([Get one free](https://console.groq.com/keys))

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/chatbot-app.git
   cd chatbot-app
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example server/.env
   ```
   Open `server/.env` and add your Groq API key:
   ```
   GROQ_API_KEY=gsk_your-key-here
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

4. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

5. **Start the backend** (from the `server/` directory)
   ```bash
   npm run dev
   ```

6. **Start the frontend** (from the `client/` directory, in a new terminal)
   ```bash
   npm run dev
   ```

7. **Open the app**
   Navigate to [http://localhost:5173](http://localhost:5173)

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | ✅ Yes | — | Your Groq API key |
| `GROQ_MODEL` | No | `llama-3.3-70b-versatile` | AI model to use |
| `PORT` | No | `3001` | Backend server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `DATABASE_PATH` | No | `./database.sqlite` | SQLite file path |

---

## Database

SQLite is used for storage. The database file is created automatically on first run at `server/database.sqlite`.

**Tables:**
- `conversations` — Stores conversation metadata (id, session_id, title, timestamps)
- `messages` — Stores individual messages (id, conversation_id, role, content, timestamp)

Messages are automatically deleted when their parent conversation is deleted (cascade).

---

## Screenshots

> Add screenshots here after running the application.

| Empty State | Chat View | Sidebar |
|:-----------:|:---------:|:-------:|
| ![Empty State](screenshots/empty.png) | ![Chat](screenshots/chat.png) | ![Sidebar](screenshots/sidebar.png) |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Server won't start | Ensure `.env` file exists in `server/` with a valid `GROQ_API_KEY` |
| "Module not found" errors | Run `npm install` in both `server/` and `client/` directories |
| AI responses are empty | Check your Groq API key and account quota at [console.groq.com](https://console.groq.com) |
| CORS errors in browser | Make sure both frontend and backend are running; Vite proxies `/api` requests |
| Database locked errors | Stop any other processes using `database.sqlite` |
| Port already in use | Change `PORT` in `.env` or kill the process using that port |
| Rate limit errors | Groq free tier has limits — wait a moment and retry |

---

## Future Improvements

- [ ] Streaming responses (Server-Sent Events)
- [ ] Export conversation as TXT/PDF
- [ ] Multiple AI model selection
- [ ] Conversation sharing via URL
- [ ] Keyboard shortcuts panel
- [ ] Voice input support
- [ ] Image generation support
- [ ] Conversation pinning
- [ ] Light theme toggle
- [ ] Docker deployment config

---

## License

This project is open source and available under the [MIT License](LICENSE).
