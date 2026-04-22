# EduKid

An educational platform for kids that provides quizzes, learning materials, and games. Parents manage child profiles and subscriptions; admins manage content and users. Available as a web app and Android mobile app (via Capacitor).

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Running the Backend](#running-the-backend)
  - [Running the Frontend](#running-the-frontend)
  - [Running on Android](#running-on-android)
- [Available Scripts](#available-scripts)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Architecture Overview](#architecture-overview)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn-ui |
| Mobile | Capacitor (Android) |
| Backend | Node.js, Express 5 |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage |
| Auth | JWT (jsonwebtoken) + bcrypt |
| Email | Nodemailer |
| i18n | i18next (English, Sinhala, Tamil) |
| Testing | Vitest (frontend), Jest (backend) |

---

## Project Structure

```
edukid/
├── src/                        # Frontend source
│   ├── components/
│   │   ├── ui/                 # shadcn-ui base components
│   │   └── widgets/            # Custom app widgets
│   ├── pages/                  # Route-level page components
│   ├── services/               # API service layer (auth, kids, etc.)
│   ├── lib/                    # Utilities (api.ts, supabaseStorage.ts)
│   ├── hooks/                  # Custom React hooks
│   ├── contexts/               # React Context providers
│   ├── locales/                # i18n translation files
│   └── test/                   # Frontend unit tests
├── backend/
│   └── src/
│       ├── modules/            # Feature modules (auth, games, quizzes, …)
│       │   ├── auth/
│       │   ├── admin/
│       │   ├── kids/
│       │   ├── users/
│       │   ├── games/
│       │   ├── quizzes/
│       │   ├── materials/
│       │   ├── subscriptions/
│       │   ├── timers/
│       │   ├── statistics/
│       │   ├── progress/
│       │   ├── reports/
│       │   ├── certificates/
│       │   ├── transactions/
│       │   └── email/
│       ├── config/             # Supabase client config
│       ├── middleware/         # Express middleware (auth, etc.)
│       ├── utils/              # Shared utilities (jwt, otp, validators)
│       ├── app.js              # Express app setup
│       ├── server.js           # HTTP server entry point
│       └── test/               # Backend unit & integration tests
└── android/                    # Capacitor Android project
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9
- A [Supabase](https://supabase.com) project
- (Optional) Android Studio for mobile builds

### Environment Variables

#### Frontend — `.env.development` / `.env.production`

```env
VITE_API_URL=http://localhost:3000/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

#### Backend — `backend/.env`

```env
PORT=3000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m

# OTP
OTP_EXPIRES_MIN=10

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=EduKid <your-email@gmail.com>

# CORS
FRONTEND_URL=http://localhost:8080
```

### Running the Backend

```bash
cd backend
npm install
npm run dev        # development with nodemon
npm start          # production
```

The API will be available at `http://localhost:3000`.

### Running the Frontend

```bash
npm install
npm run dev        # starts on http://localhost:8080
```

### Running on Android

```bash
npm run build
npx cap sync android
npx cap open android   # opens Android Studio
```

---

## Available Scripts

### Frontend

| Script | Description |
|---|---|
| `npm run dev` | Start dev server on port 8080 |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run frontend unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |

### Backend

| Script | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start production server |
| `npm test` | Run backend tests (Jest) |

---

## API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for the full REST API reference.

---

## Testing

### Frontend Tests

Tests live in `src/test/` and use [Vitest](https://vitest.dev/).

```bash
npm test              # run once
npm run test:watch    # watch mode
```

### Backend Tests

Tests live in `backend/src/test/` and use [Jest](https://jestjs.io/).

```bash
cd backend
npm test
```

Test coverage includes:
- **Unit tests** — validators, JWT utilities, OTP utilities
- **Integration tests** — auth routes (register, login, OTP), kids routes, users routes

---

## Architecture Overview

```
Mobile App (Capacitor/Android)
        │
Web App (React + Vite)
        │
        ▼
  REST API (Express)
        │
   ┌────┴────┐
   │         │
Supabase   Supabase
  DB        Storage
(PostgreSQL) (Files/Games)
```

### Authentication Flow

1. User registers → OTP sent via email
2. User verifies OTP → JWT access token issued
3. All protected routes require `Authorization: Bearer <token>` header
4. Token expiry defaults to 15 minutes (configurable via `JWT_EXPIRES_IN`)

### Subscription Model

- Users have a `Free` or `Premium` account status
- Premium access is determined by an active subscription record, not per-kid flags
- Subscriptions support monthly and yearly billing periods
- PayHere payment gateway integration available

### Role System

| Role | Description |
|---|---|
| `user` | Standard parent account |
| `admin` | Full platform management access |
| `pending` | Admin applicant awaiting approval |
