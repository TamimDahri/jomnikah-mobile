# Jom Nikah — API Reference

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/register
Register a new user.

**Body:**
```json
{
  "email": "ahmad@example.com",
  "phone": "+60123456789",
  "password": "SecurePass123",
  "persona": "man"
}
```
`persona`: `"man"` | `"woman"` | `"mahram"`

**Response 201:**
```json
{ "token": "jwt...", "userId": "...", "persona": "man" }
```

---

### POST /auth/login
**Body:** `{ "email", "password" }`

**Response 200:**
```json
{
  "token": "jwt...",
  "userId": "...",
  "persona": "man",
  "subscription": { "plan": "free", "features": [], "expiresAt": null }
}
```

---

### GET /auth/me
Returns current user and their profile.

**Response 200:**
```json
{ "user": { ... }, "profile": { ... } }
```

---

## Profiles

### POST /profiles
Create profile (one per user).

**Body:** (all matrimony fields — see shared types)

### PUT /profiles
Update own profile.

### GET /profiles/browse
Browse opposite persona profiles.

**Query params:** `country`, `purposeToNikah`, `page`

**Response:**
```json
{
  "profiles": [ { ...profile, "photos": [{ "url": "blurred_or_original", "isBlurred": true }] } ],
  "page": 1,
  "hasMore": true
}
```

Note: `url` is replaced with `blurredUrl` when caller lacks `viewPhotos` feature.

### GET /profiles/:id
Get single profile. Net worth is:
- Returned as `null` when caller lacks `viewNetWorth`
- `netWorthLocked: true` signals the mobile to show paywall

---

## Matches

### POST /matches/interest
Send interest to another user.

**Body:** `{ "toUserId": "..." }`

**Response 201:**
```json
{ "match": { ... }, "mutualMatch": false }
```
`mutualMatch: true` when both parties have sent interest → status auto-set to `"accepted"`.

### GET /matches
**Query:** `?status=pending|accepted|rejected`

Returns matches enriched with the other party's profile (`name`, `photos`, `country`, `city`).

### PUT /matches/:id
Respond to a received interest.

**Body:** `{ "status": "accepted" | "rejected" }`

Only the `toUser` can call this.

---

## Messages

### GET /messages/:matchId
🔒 Requires `chat` feature.

Returns up to 100 messages sorted by `createdAt`. Marks unread messages as read.

**Response:**
```json
[
  {
    "_id": "...",
    "matchId": "...",
    "senderId": "...",
    "content": "Assalamualaikum",
    "originalLanguage": "ms",
    "translations": { "ms": "Assalamualaikum", "th": "อัสสลามูอาลัยกุม", "en": "Peace be upon you" },
    "read": true,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
]
```

---

## Subscriptions

### POST /subscriptions/checkout
**Body:** `{ "plan": "premium" | "family" }`

**Response:** `{ "url": "https://checkout.stripe.com/..." }`

Open URL in browser to complete payment. Stripe redirects back to app on success.

### GET /subscriptions/status
Returns current subscription object from the user record.

### POST /subscriptions/webhook
Stripe webhook endpoint (raw body). Handles:
- `checkout.session.completed` → activates subscription
- `customer.subscription.deleted` → reverts to free plan

---

## Socket.io Events

Connect with: `{ auth: { token: "jwt..." } }`

### Client → Server

| Event          | Payload                                         | Description              |
|----------------|-------------------------------------------------|--------------------------|
| `join_match`   | `matchId: string`                               | Join chat room           |
| `send_message` | `{ matchId, content, originalLanguage }`        | Send a message           |
| `mark_read`    | `matchId: string`                               | Mark messages as read    |
| `typing`       | `matchId: string`                               | Broadcast typing status  |

### Server → Client

| Event           | Payload            | Description                          |
|-----------------|--------------------|--------------------------------------|
| `new_message`   | `IMessage`         | New message in a match room          |
| `messages_read` | `{ matchId }`      | Other party has read messages        |
| `user_typing`   | `{ userId, matchId }` | Other party is typing             |
| `error`         | `{ message, upgradeRequired? }` | Error (e.g. no chat sub) |

---

## Error Responses

| Status | Meaning                     |
|--------|-----------------------------|
| 400    | Bad request / validation    |
| 401    | Missing or invalid JWT      |
| 403    | Subscription feature required — `{ upgradeRequired: true }` |
| 404    | Resource not found          |
| 409    | Conflict (duplicate)        |
| 500    | Internal server error       |
