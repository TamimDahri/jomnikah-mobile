# Jom Nikah — Architecture

## Overview

Jom Nikah is a full-stack Islamic matrimonial mobile application targeting Muslims in Southeast Asia, particularly Malaysia (MY) and Southern Thailand (TH). It is built as a monorepo with a React Native mobile client and a Node.js REST + WebSocket backend.

```
jomnikah-mobile/
├── apps/
│   ├── backend/          Node.js + Express + MongoDB + Socket.io
│   └── mobile/           Expo React Native (iOS + Android)
├── packages/
│   └── shared/           Shared TypeScript types and constants
└── docs/                 Documentation
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                  React Native (Expo)                │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  Auth Flow   │  │  Browse/Match│  │   Chat    │ │
│  └──────┬───────┘  └──────┬───────┘  └─────┬─────┘ │
│         │   Axios REST    │           Socket.io     │
└─────────┼─────────────────┼─────────────────┼───────┘
          │                 │                 │
┌─────────▼─────────────────▼─────────────────▼───────┐
│                  Express API (Node.js)               │
│  /auth  /profiles  /matches  /messages  /subs       │
│                                                      │
│  Middleware: JWT Auth → Subscription Gating          │
└──────────┬──────────────────────────┬────────────────┘
           │                          │
    ┌──────▼──────┐          ┌────────▼────────┐
    │   MongoDB   │          │  External APIs  │
    │  (Mongoose) │          │  ┌───────────┐  │
    │             │          │  │  Stripe   │  │
    │  Users      │          │  │  Cloudinary│ │
    │  Profiles   │          │  │  Google   │  │
    │  Matches    │          │  │  Translate│  │
    │  Messages   │          │  └───────────┘  │
    │  Subs       │          └─────────────────┘
    └─────────────┘
```

---

## Data Flow

### Authentication
1. User registers with email, phone, password, and persona
2. Password hashed via bcryptjs (12 rounds)
3. JWT issued (7-day expiry), stored in Expo SecureStore
4. All subsequent requests include `Authorization: Bearer <token>`

### Freemium Gating
Every gated action goes through `requireFeature(feature)` middleware:

```
Request → authenticate() → requireFeature('chat') → Handler
                              ↓
              User.hasFeature() checks subscription.features[]
              and subscription.expiresAt validity
```

| Feature       | Required Plan | Who It Applies To          |
|---------------|--------------|----------------------------|
| `chat`        | premium+     | All personas               |
| `viewPhotos`  | premium+     | All personas               |
| `viewNetWorth`| premium+     | Women viewing men's profiles|

### Profile Browsing & Photo Gating
- Backend returns both `url` (original) and `blurredUrl` (Cloudinary blurred transformation)
- API replaces `url` with `blurredUrl` when user lacks `viewPhotos` feature
- Mobile renders `BlurredImage` with `expo-blur` overlay and paywall trigger

### Real-time Chat (Socket.io)
```
Client sends: send_message → { matchId, content, originalLanguage }
Server:
  1. Verifies match exists and is accepted
  2. Checks sender has `chat` feature
  3. Calls Google Translate API → generates ms/th/en translations
  4. Saves Message document with translations
  5. Emits new_message to match room
Client: renders MessageBubble with toggle between original & translated
```

### Interest / Match System
- Either persona (man or woman) can send interest to the other
- Mahram sends/receives interests on behalf of their ward
- If A sends interest to B and B already sent to A → auto-accept (mutual match)
- Accepted matches unlock the Chat tab entry

---

## Persona Matrix

| Action                     | Man | Woman | Mahram |
|----------------------------|-----|-------|--------|
| Browse profiles            | ✅   | ✅    | ❌ (manages daughter) |
| Send interest              | ✅   | ✅    | ✅ (on behalf)       |
| Receive interest           | ✅   | ✅    | ✅ (daughter's)      |
| Set own net worth          | ✅   | ❌    | —                    |
| Set dowry expectation      | ❌   | ✅    | —                    |
| Pay to chat                | ✅   | ✅    | ✅                   |
| Pay to see unblurred photos| ✅   | ✅    | ✅                   |
| Pay to see men's net worth | ❌   | ✅    | ✅                   |

---

## Tech Decisions

| Decision            | Choice             | Reason                                              |
|---------------------|--------------------|-----------------------------------------------------|
| Mobile framework    | Expo (React Native)| Fastest path to iOS+Android with managed workflow   |
| State management    | Zustand            | Minimal boilerplate, no Provider wrapping           |
| Real-time           | Socket.io          | Rooms, typing indicators, read receipts out of box  |
| Database            | MongoDB (Mongoose) | Flexible schema for evolving profile fields         |
| Image storage       | Cloudinary         | Built-in blur/transform CDN for freemium photo gating|
| Translation         | Google Translate   | Best Malay/Thai accuracy                            |
| Payments            | Stripe             | Supports MY/TH, subscription lifecycle webhooks     |
| Token storage       | Expo SecureStore   | Encrypted native keychain, safer than AsyncStorage  |
