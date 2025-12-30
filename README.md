# DisapperText (Pastebin Lite)

A secure, ephemeral pastebin application built with modern web technologies. Designed for the Aganitha Full Stack Developer assessment.

## 🚀 Overview

DisapperText allows users to share sensitive text snippets that self-destruct. It enforces strict availability constraints based on time (TTL) or view counts, ensuring content is transient and secure.

**Live Demo URL**: *(Please Insert Deployment URL Here)*

---

## ✨ Key Features

- **Ephemeral Storage**: Pastes automatically expire after a set duration or view limit.
- **Burn-on-Read**: Option to allow a paste to be viewed only once.
- **Secure by Default**: Implements advanced security headers, rate limiting, and sanitization.
- **Strict API Compliance**: Adheres to RFC-like JSON specifications for deterministic testing.
- **Responsive UI**: A clean, dark-mode compatible interface using Tailwind CSS v4.

---

## 🛠️ Technology Stack

- **Frontend**: [React](https://react.dev/) (Vite), [Tailwind CSS v4](https://tailwindcss.com/), [React Router](https://reactrouter.com/)
- **Backend**: [Node.js](https://nodejs.org/), [Express](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (Mongoose ODM)
- **Security**: Helmet, Express-Rate-Limit, Mongo-Sanitize, XSS-Clean

---

## 🏗️ Architecture & Design Decisions

### Persistence Layer: MongoDB
I chose **MongoDB** for this implementation because:
- **Schema Flexibility**: The document model perfectly fits the `Paste` structure (content, metadata).
- **TTL Support**: MongoDB has native TTL support (though I implemented lazy logic for stricter control).
- **JSON Native**: Seamless integration with the Node.js backend.

### Security Implementation
To ensure the application is production-ready, I implemented a "Defense in Depth" strategy:
1.  **Rate Limiting**: Limits IP to 100 requests / 10 mins to prevent abuse.
2.  **NoSQL Injection Protection**: Sanitizes inputs to prevent operator injection (e.g., `{$gt: ""}`).
3.  **XSS Protection**: Sanitizes HTML input to prevent cross-site scripting.
4.  **Secure Headers**: Application applies `Strict-Transport-Security`, `X-Frame-Options`, etc.

### Expiration Logic
Expiration is handled with a hybrid approach:
- **Time-based**: Checked lazily (`ExpiresAt` vs `CurrentTime`) to allow for `x-test-now-ms` header support (Deterministic Testing).
- **View-based**: Atomic `$inc` operations ensure view limits are strictly enforced even under race conditions.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Connection String (Local or Atlas/Neon)

### 1. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Configure Environment
# Create a .env file with the following:
# MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/disappertext
# PORT=5000
# FRONTEND_URL=http://localhost:5173

# Start Development Server
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Development Server
npm run dev
```

Visit `http://localhost:5173` to view the application.

---

## 🧪 Testing & API

### Deterministic Time Testing
The application supports the `x-test-now-ms` header for testing expiration logic without waiting.
**Enable Test Mode**: Set `TEST_MODE=1` in `backend/.env`.

**Example Request**:
```bash
curl -X GET http://localhost:5000/api/pastes/<paste_id> \
     -H "x-test-now-ms: 1735660000000"
```

### API Endpoints

- **GET** `/api/healthz`
    - Returns `{ "ok": true }` if DB is connected.
- **POST** `/api/pastes`
    - Body: `{ "content": "text", "ttl_seconds": 60, "max_views": 5 }`
    - Returns: `{ "id": "...", "url": "..." }`
- **GET** `/api/pastes/:id`
    - Returns: `{ "content": "...", "remaining_views": 4, "expires_at": "..." }`

---

## 📝 Submission Notes
- **Repo**: [GitHub Repository Link]
- **Time Taken**: approx. 3 hours
- **Approach**: Focused on meeting strict functional requirements first, then layering security and polish.
