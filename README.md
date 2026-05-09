# 💍 Jom Nikah — Mobile App

> Platform perkahwinan Islam untuk Muslim di Asia Tenggara

A full-stack Islamic matrimonial mobile app targeting Muslims in Malaysia, Southern Thailand, and the broader Southeast Asian region. Built with React Native (Expo) and Node.js.

---

## Features

- **3 Personas** — Man, Woman, Mahram (guardian/wali)
- **Freemium model** — Match for free, pay to chat / see unblurred photos / see net worth
- **Auto-translation** — Chat messages translated between Malay, Thai, and English in real time
- **Islamic profile fields** — Dowry (mas kahwin), purpose to nikah, target year to marry, net worth
- **Interest system** — Send/receive interest; mutual interests auto-match
- **Real-time chat** — Socket.io with typing indicators and read receipts
- **Photo blur** — Profile photos blurred until premium subscription

---

## Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Mobile   | Expo 52 · React Native · TypeScript           |
| Navigation | React Navigation 7                          |
| State    | Zustand                                       |
| Backend  | Node.js · Express · TypeScript                |
| Database | MongoDB · Mongoose                            |
| Real-time | Socket.io                                   |
| Images   | Cloudinary                                    |
| Translate | Google Cloud Translate API                   |
| Payments | Stripe                                        |
| Auth     | JWT · Expo SecureStore                        |

---

## Quick Start

See [docs/SETUP.md](docs/SETUP.md) for full setup instructions.

```bash
npm install
npm run backend   # Start API server (port 5000)
npm run mobile    # Start Expo dev server
```

---

## Documentation

| Doc | Description |
|-----|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design, data flow, tech decisions |
| [API.md](docs/API.md) | All REST endpoints and Socket.io events |
| [FEATURES.md](docs/FEATURES.md) | Freemium rules, persona matrix, translation flow |
| [SETUP.md](docs/SETUP.md) | Local development setup guide |

---

## Subscription Plans

| Plan | Price | Unlocks |
|------|-------|---------|
| Percuma (Free) | RM0 | Browse + Interest |
| Premium | RM49/bulan | + Chat + Photos + Net Worth |
| Keluarga (Family) | RM89/bulan | + Wali account + Counselling |

---

## Target Markets

🇲🇾 Malaysia · 🇹🇭 Thailand (South) · 🇸🇬 Singapore · 🇮🇩 Indonesia · 🇧🇳 Brunei

---

*Dibuat dengan ❤️ untuk umat Islam di Asia Tenggara*
