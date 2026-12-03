# CampusConnect

A college-specific academic networking platform connecting students, faculty, and administrators.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query
- **Backend:** Node.js, Express, TypeScript, Socket.IO
- **Database:** MongoDB Atlas with Mongoose (`campusconnect`)
- **Security & Validation:** JWT, bcrypt, Zod, Helmet, CORS, express-rate-limit
- **Media Storage:** Cloudinary

## Project Structure

```
CampusConnect/
├── client/          # React + Vite + TypeScript frontend
├── server/          # Node.js + Express + TypeScript backend
├── .gitignore
└── README.md
```

## Getting Started

### 1. Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB Atlas URI, JWT secret, and Cloudinary credentials
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Roles

- **Student:** Manage profile, discover peers, send/accept connections, publish projects, apply to teams, post on Campus Feed, view opportunities & events.
- **Faculty:** Manage profile, publish & manage own events, workshops, and opportunities, participate in Campus Feed & ProjectHub.
- **Admin:** Verify accounts, manage users, moderate reported content, and view platform statistics.
