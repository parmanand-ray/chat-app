# Talko backend

Express + Socket.IO API. Entry: `index.js`. See the root `README.md` for setup and `.env.example` for all variables.

## REST API (all JSON, auth via httpOnly `token` cookie)
| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/signup` | `{ username, email, password }` (rate limited) |
| POST | `/api/auth/login` | `{ loginID, password }` — username or email (rate limited) |
| POST | `/api/auth/logout` | clears the cookie |
| POST | `/api/auth/forgot-password` | `{ email }` — always returns the same generic message |
| GET | `/api/auth/reset-password/:token` | is the reset link still valid? |
| POST | `/api/auth/reset-password/:token` | `{ password }` (min 8 chars), single-use |
| GET | `/api/user/current` | logged-in user |
| GET | `/api/user/all-users` | other users (public fields) + last message + unread count |
| PUT | `/api/user/profile` | multipart: `name`, `bio`, `image`, `removeImage` |
| GET | `/api/message/get/:userId` | conversation; marks incoming as read |
| POST | `/api/message/send/:userId` | multipart: `message`, `image`, `replyTo` |
| PATCH | `/api/message/:id` | edit own message `{ message }` |
| DELETE | `/api/message/:id` | delete own message for everyone |
| POST | `/api/message/:id/react` | `{ emoji }` toggle (👍 ❤️ 😂 😮 😢 🙏) |
| GET/PUT/DELETE | `/api/admin/users[/:id]` | admin only |
| GET | `/api/health` | `{ db, imageUpload }` |

## Socket.IO events
The socket is authenticated from the same cookie (no client-supplied user id).
- Server → client: `onlineUsers`, `newMessage`, `messageUpdated`, `messagesRead`, `unreadCleared`, `typing`, `userOffline`, `userUpdated`, `userDeleted`
- Client → server: `typing { to, isTyping }`, `markRead { from }`
