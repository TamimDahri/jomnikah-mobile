# Jom Nikah — Local Development Setup

## Prerequisites

| Tool        | Version    | Install                          |
|-------------|------------|----------------------------------|
| Node.js     | >= 20.0.0  | https://nodejs.org               |
| npm         | >= 10.0.0  | Bundled with Node                |
| MongoDB     | >= 7.0     | https://www.mongodb.com          |
| Expo CLI    | latest     | `npm install -g expo-cli`        |
| Expo Go app | latest     | iOS App Store / Google Play      |

---

## 1. Clone & Install

```bash
git clone https://github.com/TamimDahri/jomnikah-mobile.git
cd jomnikah-mobile
npm install
```

This installs dependencies for all workspaces (`backend`, `mobile`, `shared`).

---

## 2. Backend Setup

### Copy env file
```bash
cp apps/backend/.env.example apps/backend/.env
```

### Edit `apps/backend/.env`

| Variable                  | How to get it                                   |
|---------------------------|-------------------------------------------------|
| `MONGODB_URI`             | Local: `mongodb://localhost:27017/jomnikah`     |
| `JWT_SECRET`              | Any random 32+ char string                      |
| `CLOUDINARY_*`            | Create free account at cloudinary.com           |
| `GOOGLE_TRANSLATE_API_KEY`| Google Cloud Console → Translation API          |
| `STRIPE_SECRET_KEY`       | Stripe Dashboard → Developers → API keys        |
| `STRIPE_WEBHOOK_SECRET`   | `stripe listen --forward-to localhost:5000/api/subscriptions/webhook` |
| `STRIPE_PRICE_PREMIUM`    | Stripe Dashboard → Products → Premium price ID  |
| `STRIPE_PRICE_FAMILY`     | Stripe Dashboard → Products → Family price ID   |

### Start MongoDB
```bash
mongod --dbpath /usr/local/var/mongodb
```

### Start backend
```bash
npm run backend
# Server running on port 5000
```

---

## 3. Mobile Setup

### Create env file
```bash
# apps/mobile/.env
EXPO_PUBLIC_API_URL=http://<your-local-ip>:5000/api
```

> Use your machine's LAN IP (not `localhost`) so the phone/emulator can reach it.
> Find it with `ipconfig` (Windows) or `ifconfig` (Mac/Linux).

### Start mobile
```bash
npm run mobile
# Opens Expo dev server
```

Scan the QR code with **Expo Go** on your phone.

---

## 4. Stripe Webhook (local testing)

Install the Stripe CLI and forward events to your local server:

```bash
stripe listen --forward-to localhost:5000/api/subscriptions/webhook
```

Copy the webhook signing secret it prints and add it to `.env` as `STRIPE_WEBHOOK_SECRET`.

---

## 5. Running Both Simultaneously

Open two terminals:

**Terminal 1:**
```bash
npm run backend
```

**Terminal 2:**
```bash
npm run mobile
```

---

## Project Structure Quick Reference

```
apps/backend/src/
  config/       DB connection, env vars
  middleware/   JWT auth, subscription gating
  models/       Mongoose schemas
  routes/       Express route handlers
  services/     Google Translate, Stripe
  socket/       Socket.io real-time chat

apps/mobile/src/
  navigation/   React Navigation stack & tab setup
  screens/      All app screens (auth, browse, chat, etc.)
  components/   Reusable UI (ProfileCard, MessageBubble, PaywallModal, BlurredImage)
  store/        Zustand global state (auth, profile)
  services/     Axios API client, Socket.io client
  theme/        Colors, spacing, typography

packages/shared/src/types/
  index.ts      All shared TypeScript types and constants
```

---

## Common Issues

**"Network request failed" on mobile**
→ Make sure `EXPO_PUBLIC_API_URL` uses your LAN IP, not `localhost`.

**MongoDB connection refused**
→ Start MongoDB: `mongod` or `brew services start mongodb-community`

**Stripe webhook not received**
→ Run `stripe listen --forward-to localhost:5000/api/subscriptions/webhook`

**Photos not uploading**
→ Add Cloudinary credentials to `.env`; without them uploads will fail silently.
