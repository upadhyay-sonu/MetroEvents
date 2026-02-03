# ⚡ Google OAuth - Quick Start (5 minutes)

Fastest way to get Google Sign-In working.

---

## 📋 What You Need

1. Google account (any Gmail works)
2. Access to [Google Cloud Console](https://console.cloud.google.com)
3. Backend running: `npm start`
4. Frontend running: `npm run dev` (or in another terminal)

---

## 🚀 5-Step Setup

### Step 1: Get Google Credentials (2 min)

1. Open: https://console.cloud.google.com
2. Create new project (or use existing)
3. Go to: **APIs & Services** → **Credentials**
4. Click: **+ CREATE CREDENTIALS** → **OAuth client ID**
5. Type: **Web application**
6. Name: `MetroEvents`
7. Authorized origins (add):
   - `http://localhost:5173`
   - `http://localhost:3000`
8. Authorized redirect URIs (add):
   - `http://localhost:5000/api/auth/google/callback`
9. Click: **CREATE**
10. Copy the **Client ID** and **Client Secret** to notepad

---

### Step 2: Update backend/.env (1 min)

Open `backend/.env` and add:

```env
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

Replace `YOUR_CLIENT_ID_HERE` and `YOUR_CLIENT_SECRET_HERE` with actual values from Step 1.

**Rules**:
- No quotes
- No spaces
- Exact URLs (no trailing slashes)

---

### Step 3: Restart Backend (1 min)

```bash
# In terminal where backend is running:
# Press: Ctrl+C (to stop)
npm start
```

Wait for:
```
✓ Server running on port 5000
✓ CORS enabled for: http://localhost:5173
```

---

### Step 4: Test Frontend (1 min)

1. Open: http://localhost:5173 in browser
2. Look for **"Sign in with Google"** button
3. Click it

---

### Step 5: Verify Login (Optional)

After clicking, you should:
1. See Google login page
2. Select your Google account
3. Click "Continue"
4. Be redirected back to your app
5. See your name/email (logged in)

✅ **Done!**

---

## ⚠️ If It Doesn't Work

### Error: "invalid_client"
- Check Client ID and Secret in `.env`
- Make sure no typos
- Restart backend after changing `.env`

### Error: "redirect_uri_mismatch"
- Check authorized redirect URI in Google Cloud
- Should be: `http://localhost:5000/api/auth/google/callback`
- No trailing slash
- Exact match required

### Error: JavaScript origin "localhost" not allowed
- Go to Google Cloud → Credentials
- Edit your OAuth client
- Add authorized origins:
  - `http://localhost:5173`
  - `http://localhost:3000`

### Stuck on Google login page
- Check Client ID is correct
- Clear browser cache (Ctrl+Shift+Delete)
- Try incognito/private window

### See full troubleshooting: [`GOOGLE_OAUTH_TROUBLESHOOTING.md`](GOOGLE_OAUTH_TROUBLESHOOTING.md)

---

## 🎯 What's Happening Behind the Scenes

```
Click "Sign in with Google"
    ↓
Frontend sends you to Google
    ↓
You log in at Google
    ↓
Google sends you back to backend with special code
    ↓
Backend exchanges code for your info (name, email, picture)
    ↓
Backend creates account for you in database
    ↓
Backend creates secure token
    ↓
Backend sends token to frontend
    ↓
Frontend stores token and marks you as logged in
    ↓
✅ You're logged in!
```

---

## 📝 Files You Edited

1. `backend/.env` - Added Google credentials
2. `backend/src/server.js` - Added Passport initialization (done)
3. `backend/src/routes/auth.js` - Updated with OAuth routes (done)

---

## ✅ Success Indicators

- ✅ Can click "Sign in with Google"
- ✅ Redirects to Google login
- ✅ Can select your account
- ✅ Redirects back to your app
- ✅ See logged-in state (name visible)
- ✅ No errors in browser console

---

## 📞 Need Help?

See full guides:
- **Setup details**: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md)
- **Troubleshooting**: [`GOOGLE_OAUTH_TROUBLESHOOTING.md`](GOOGLE_OAUTH_TROUBLESHOOTING.md)
- **Architecture**: [`ARCHITECTURE.md`](ARCHITECTURE.md)

---

## 🚀 Next Steps

After OAuth works:
1. Test user creation in database
2. Test logout
3. Test API endpoints with token
4. Plan production deployment

---

**You've got this! 5 minutes and you're done.**
