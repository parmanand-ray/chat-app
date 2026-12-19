# Talko — Real-Time Chat App

Talko is a full-stack real-time chat app built with **MongoDB, Express, React (Vite) and Socket.IO**.

**Live:** https://talko-4x7q.onrender.com

## Features
- Secure signup / login (httpOnly JWT cookie, bcrypt, rate-limited auth)
- **Forgot password**: email reset link, single-use, expires in 30 min
- Real-time 1-to-1 messaging over Socket.IO (multi-tab aware)
- Online status + **last seen**, **typing indicator**
- **Read receipts** (✓ sent, ✓✓ read) and unread badges (plus unread count in the tab title)
- **Reply / quote**, **emoji reactions**, **edit** and **delete for everyone**
- **Search inside a chat** with highlighted matches
- Emoji picker, image sharing with lightbox (needs Cloudinary), clickable links
- Profile: display name, bio, avatar (avatar needs Cloudinary)
- **Dark / light mode** (saved per device), fully responsive (320px → 4K)
- Admin panel: search, edit and delete users

## Project structure
```
backend/   Express API + Socket.IO (index.js is the entry)
frontend/  React + Vite + Tailwind v4 + Redux Toolkit
```

## Run locally
```bash
# 1) Backend
cd backend
cp .env.example .env      # fill MONGODB_URL + JWT_SECRET_KEY
npm install
npm run dev               # http://localhost:3000

# 2) Frontend (new terminal)
cd frontend
cp .env.example .env      # VITE_SERVER_URL=http://localhost:3000
npm install
npm run dev               # http://localhost:5173
```
Without SMTP settings, the password-reset link is printed in the backend console (development only).
Without Cloudinary keys, image sharing / avatar upload is disabled — everything else works.

## Deploy on Render (two services, same as before)
**Backend — Web Service** (root directory `backend`)
- Build command: `npm install`
- Start command: `npm start`
- Environment: `MONGODB_URL`, `JWT_SECRET_KEY`, `FRONTEND_URL`, `CLIENT_URL`, optional `CLOUDE_NAME`, `CLOUDE_API_KEY`, `CLOUDE_API_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`
- MongoDB Atlas → Network Access must allow `0.0.0.0/0` (Render IPs change).

**Frontend — Static Site** (root directory `frontend`)
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment (optional): `VITE_SERVER_URL` = backend URL (defaults to `https://chat-app-8qz5.onrender.com`)
- **Redirects/Rewrites:** add a rewrite `/*` → `/index.html` so `/profile`, `/reset-password/...` work on refresh.

See `backend/.env.example` and `frontend/.env.example` for every variable.
