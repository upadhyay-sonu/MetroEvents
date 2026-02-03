# 🚨 Google OAuth - Environment Setup (URGENT)

Your backend is crashing because Google OAuth credentials are missing.

**Fix Time: 10 minutes**

---

## ✋ Before Reading Further

You should have already:
- ✅ Created Google Cloud project
- ✅ Created OAuth client (Web application)
- ✅ Got Client ID and Client Secret

If not, follow: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md) (Steps 1-2 only = 5 min)

---

## 🔧 Fix This NOW

### Step 1: Open backend/.env

**Location**: `c:/Users/Sonuu/Desktop/MetroEvents/backend/.env`

### Step 2: Add These 3 Lines

```env
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Step 3: Replace Placeholders

From your Google Cloud credentials:
- `YOUR_CLIENT_ID_HERE` → Paste your actual Client ID
- `YOUR_CLIENT_SECRET_HERE` → Paste your actual Client Secret

**Example** (with fake values):
```env
GOOGLE_CLIENT_ID=123456789-abcdefghij.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-1234567890abcdefgh
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Step 4: Save File

**Important**: No quotes, no spaces around `=`

### Step 5: Restart Backend

```bash
# Stop current backend (Ctrl+C in terminal)
npm run dev
```

Wait for:
```
✓ Google OAuth strategy configured
✓ Server running on port 5000
```

---

## ✅ Verify It Works

### Test 1: Backend doesn't crash
```
npm run dev
# Should NOT see: "TypeError: OAuth2Strategy requires a clientID"
# Should see: "✓ Google OAuth strategy configured"
```

### Test 2: Click login button
1. Open http://localhost:5173
2. Click "Sign in with Google"
3. Should redirect to Google login (not show error)

---

## 🔍 Still Getting Error?

### Error: "OAuth2Strategy requires a clientID"
- ❌ Credentials not in .env
- ✅ Add them (follow steps above)

### Error: "invalid_client"
- ❌ Wrong Client ID or Secret
- ✅ Copy exact values from Google Cloud
- ✅ Restart backend

### Error: "redirect_uri_mismatch"
- ❌ URL doesn't match Google Cloud setting
- ✅ Check Google Cloud → Credentials
- ✅ Authorized redirect URI should be: `http://localhost:5000/api/auth/google/callback`

---

## 📝 backend/.env Example

```env
# MongoDB
MONGODB_URI=mongodb+srv://...

# Google OAuth (ADD THESE!)
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxx
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# JWT
JWT_SECRET=your_secret_key

# Other settings...
PORT=5000
NODE_ENV=development
```

---

## 🚀 Once It Works

1. Frontend shows "Sign in with Google" button ✓
2. Click button doesn't show error ✓
3. Redirects to Google login page ✓
4. Can select account ✓
5. Returns to your app ✓

---

## 📞 Help

**Where to get credentials?**
→ Follow: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md) (Steps 1-2 = 5 min)

**Still broken?**
→ Check: [`GOOGLE_OAUTH_TROUBLESHOOTING.md`](GOOGLE_OAUTH_TROUBLESHOOTING.md)

**Want full details?**
→ Read: [`AUTHENTICATION_COMPLETE.md`](AUTHENTICATION_COMPLETE.md)

---

## ⏱️ Timeline

1. **Right now** (5 min): Add credentials to backend/.env
2. **Next** (1 min): Restart backend
3. **Then** (1 min): Test login button
4. **Done!** Backend OAuth ready

---

**Add those 3 lines to backend/.env and restart. That's it.**
