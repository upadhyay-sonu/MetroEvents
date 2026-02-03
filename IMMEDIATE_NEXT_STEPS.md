# Immediate Next Steps (After Session Fix)

## What Was Fixed

✅ `express-session` installed
✅ Session middleware configured (line 51-63 in server.js)
✅ Passport session enabled
✅ Demo events auto-insert on empty DB
✅ /api/events always returns 200
✅ Google OAuth session support enabled

## 🚀 Quick Start

### 1. Restart Backend
```bash
cd backend
npm install express-session  # Already done if using latest
npm start
```

### 2. Check Console Output
Look for:
- `✓ Server running on port 5000`
- NO errors about "session support"
- `✓ MongoDB connected successfully`

### 3. Test in Browser
```
http://localhost:5000/api/events?page=1
```

Expected Response:
```json
{
  "success": true,
  "data": [
    {
      "title": "Sydney Tech Conference 2025",
      "description": "...",
      "dateTime": "2025-03-04T...",
      "venue": "Sydney Convention Centre",
      "category": "Technology",
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "pages": 1
  }
}
```

### 4. Test Google Login
1. Set `.env` variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback`

2. Click "Login with Google" on frontend
3. Should NOT see "session support" error
4. User should be logged in with session established

### 5. Monitor Logs
Key log messages to expect:

```
✓ Server running on port 5000
✓ MongoDB connected successfully
📍 GET /api/events | city=Sydney, page=1, limit=20
📋 No events in DB. Inserting demo events...
✓ Demo events inserted successfully
✓ Demo events loaded: 5 (total: 5)
```

## Troubleshooting

| Error | Fix |
|-------|-----|
| `address already in use :::5000` | `taskkill /PID [pid] /F` or change PORT |
| `Google OAuth not configured` | Set env vars in .env |
| `/api/events` returns 500 | Check MongoDB connection logs |
| Demo events not showing | Restart server, clear browser cache |
| Session error persists | Delete node_modules, `npm install` again |

## What Happens on First Run

1. Server starts
2. First request to `/api/events` finds empty DB
3. Auto-inserts 5 demo Sydney events
4. Returns demo events to frontend
5. UI shows events immediately
6. Subsequent requests show same events

## Next: Configure Google OAuth

See: `GOOGLE_OAUTH_QUICK_START.md`

This is OPTIONAL for basic testing. Events will show without it.

## Architecture Summary

```
Browser → Frontend (Vite)
           ↓
           API (Express)
           ↓
           Session Middleware (express-session)
           ↓
           Passport (Google OAuth)
           ↓
           MongoDB (Events Collection)
           ↓
           Demo Events (if empty)
```

## Files to Commit

```
backend/src/server.js          (session middleware added)
backend/src/routes/events.js   (demo events logic added)
backend/src/routes/auth.js     (session: true enabled)
backend/package.json           (express-session added)
```

## Production Deployment

When deploying:

1. Ensure `npm install` runs (installs express-session)
2. Set `NODE_ENV=production` 
3. Update `GOOGLE_CALLBACK_URL` to production domain
4. Session cookies will auto-secure (HTTPS only)
5. Demo events will auto-populate first visit

No downtime required - restart server and go live.
