# ⚡ SETUP NOW - 10 Minutes

Your backend needs 3 environment variables to work.

---

## 🎯 What to Do RIGHT NOW

### 1️⃣ Open This File

**File**: `backend/.env` (in your project)

Path: `C:\Users\Sonuu\Desktop\MetroEvents\backend\.env`

### 2️⃣ Add These 3 Lines

```env
GOOGLE_CLIENT_ID=REPLACE_THIS_WITH_YOUR_CLIENT_ID
GOOGLE_CLIENT_SECRET=REPLACE_THIS_WITH_YOUR_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### 3️⃣ Where to Get Values?

**You need** Google OAuth credentials from Google Cloud Console.

**Have them already?**
→ Skip to Step 4

**Don't have them?**
→ Spend 5 minutes: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md) (Steps 1-2 only)

### 4️⃣ Replace the Placeholders

From Google Cloud, copy:
- **Client ID** → Replace `REPLACE_THIS_WITH_YOUR_CLIENT_ID`
- **Client Secret** → Replace `REPLACE_THIS_WITH_YOUR_CLIENT_SECRET`

Example (fake values):
```env
GOOGLE_CLIENT_ID=123456789-abcd.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-1234567890
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### 5️⃣ Save File

**Don't forget to save!**

### 6️⃣ Restart Backend

```bash
# Stop backend (Ctrl+C in terminal)
npm run dev
```

---

## ✅ Did It Work?

You should see:
```
✓ Google OAuth strategy configured
✓ Server running on port 5000
```

**NOT this**:
```
TypeError: OAuth2Strategy requires a clientID
```

---

## 🧪 Quick Test

1. Open: http://localhost:5173
2. Click: "Sign in with Google" button
3. Should: Redirect to Google login page
4. Should NOT: Show error message

---

## 📋 Checklist

- [ ] Have Google Client ID
- [ ] Have Google Client Secret
- [ ] Opened backend/.env
- [ ] Added 3 lines
- [ ] Replaced placeholders with real values
- [ ] Saved file
- [ ] Restarted backend (npm run dev)
- [ ] See "✓ Google OAuth strategy configured" in logs
- [ ] Frontend loads: http://localhost:5173
- [ ] Click "Sign in with Google" works

---

## 🚀 That's It!

After these 10 minutes, you can:
- ✅ Login with Google
- ✅ Create accounts
- ✅ Store users in database
- ✅ Use protected routes

---

## 🆘 Already Have Credentials?

1. Copy **Client ID** from Google Cloud
2. Copy **Client Secret** from Google Cloud
3. Paste into `backend/.env`
4. Restart with `npm run dev`
5. Done!

---

## ❓ Don't Have Credentials?

1. Go to: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md)
2. Follow Steps 1-2 (5 minutes)
3. Get Client ID and Secret
4. Come back to this file
5. Continue from step 2

---

## 📍 File Locations

| File | Path |
|------|------|
| backend/.env | `C:\Users\Sonuu\...\backend\.env` |
| .env.example | `C:\Users\Sonuu\...\backend\.env.example` |
| auth.js | `C:\Users\Sonuu\...\backend\src\routes\auth.js` |
| passport.js | `C:\Users\Sonuu\...\backend\src\config\passport.js` |

---

**Need more help?**

- **Details**: [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md)
- **Errors**: [`GOOGLE_OAUTH_TROUBLESHOOTING.md`](GOOGLE_OAUTH_TROUBLESHOOTING.md)
- **Urgent setup**: [`GOOGLE_OAUTH_ENV_SETUP.md`](GOOGLE_OAUTH_ENV_SETUP.md)

---

# **STOP READING AND DO THIS:**

1. Open `backend/.env`
2. Add 3 lines with your Google credentials
3. Save
4. Run `npm run dev`
5. Click "Sign in with Google"
6. ✅ Done!

**Time: 10 minutes. Start now.**
