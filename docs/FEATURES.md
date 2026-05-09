# Jom Nikah — Feature Specification

## Target Audience
Muslims in Southeast Asia seeking marriage, with primary focus on:
- **Malaysia** (Bahasa Melayu)
- **Southern Thailand** (Thai / Bahasa Melayu)
- Secondary: Singapore, Indonesia, Brunei

---

## Personas

### 1. Man (Lelaki)
- Registers and builds a full profile
- Can browse women's profiles
- Can send **and** receive interest from women
- Sets his own **net worth** on his profile (visible to premium women only)
- Pays to unlock: chat, unblurred photos
- Cannot see women's net worth (not applicable — women set dowry instead)

### 2. Woman (Wanita)
- Registers and builds a full profile
- Can browse men's profiles
- Can send **and** receive interest from men
- Sets her **dowry expectation (mas kahwin)** on her profile
- Pays to unlock: chat, unblurred photos, men's net worth

### 3. Mahram / Wali (Guardian)
- Registers on behalf of a daughter / ward
- Links their account to the ward's profile (`mahramOf`)
- Can manage the ward's profile
- Sends and receives interests on her behalf
- Participates in accepted chat conversations with suitors
- Subject to same subscription rules for chat/photo access

---

## Freemium Model

### Free (Percuma — RM0)
- Create and publish profile
- Browse opposite persona profiles (20/day)
- Send and receive interest (unlimited)
- **Cannot** chat with matches
- **Cannot** view unblurred profile photos
- **Cannot** view men's net worth (women only)

### Premium (RM49/month)
- Everything in Free
- **Unlimited chat** with accepted matches
- **Unblurred profile photos** (all personas)
- **View men's net worth** (women only)
- Profile boosted in search results
- Priority customer support
- 7-day free trial for new subscribers

### Family / Keluarga (RM89/month)
- Everything in Premium
- **Wali / Mahram sub-account** (father manages alongside daughter)
- **Family-guided communication** — mahram included in chat thread
- **Monthly marriage counselling session** (video call)
- **Enhanced background verification** badge
- **Personal account manager**

---

## Islamic Matrimony Profile Fields

Beyond standard dating app fields, Jom Nikah captures:

| Field                  | Who Sets It | Visibility        |
|------------------------|-------------|-------------------|
| Dowry expectation      | Woman       | All               |
| Net worth              | Man         | Premium women only|
| Purpose to nikah       | All         | All               |
| Target year to marry   | All         | All               |
| Religiosity            | All         | All               |
| Sect (mazhab)          | All         | All               |

**Purpose to Nikah options:**
- `monogamy` — Seeking single marriage
- `polygamy` — Open to or seeking polygamous marriage
- `open` — No preference / open to discussion

---

## Auto-Translation in Chat

All messages are translated server-side immediately upon sending.

**Languages supported:** Bahasa Melayu (`ms`), Thai (`th`), English (`en`)

**Flow:**
1. Sender types in their preferred language and selects it from the language bar
2. Server receives the message, calls Google Translate API
3. All 3 translations are stored on the Message document
4. Both sender and receiver can tap "Terjemah" on any bubble to toggle the translation
5. Each user's language preference is local state — no server sync required

---

## Interest / Match System

1. **Send Interest** — Either man or woman taps "Hantar Minat" on a profile
2. **Pending state** — Receiver sees the interest in the Menunggu tab
3. **Mutual interest** — If both parties have sent interest to each other, status auto-upgrades to `accepted` (no manual accept needed for mutual)
4. **Manual accept/reject** — Receiver can explicitly accept or reject
5. **Accepted** — Match appears in the Padanan tab; Chat becomes available (if subscribed)
6. **Mahram flow** — Mahram can accept/reject on behalf of their ward

---

## Photo Blurring Implementation

- On upload, Cloudinary generates two versions: `url` (original) and `blurredUrl` (pixelated transform)
- Backend stores both URLs
- API response substitutes `url → blurredUrl` when caller lacks `viewPhotos`
- Mobile applies `expo-blur` overlay with a lock icon for additional UX clarity
- Tapping the lock opens `PaywallModal` → Subscription screen

---

## Safety & Modesty

- All profiles reviewed before activation (manual verification queue)
- Photo guidelines enforce modest dress (no immodest photos)
- Verified identity badge shown after IC/passport check
- Communication stays within the platform (no phone number sharing until both agree)
- Report / block system (roadmap v1.1)
