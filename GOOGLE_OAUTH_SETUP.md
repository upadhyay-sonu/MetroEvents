# 🔐 Google OAuth Setup Guide

Complete step-by-step guide to configure Google OAuth for MetroEvents.

---

## ⚠️ Prerequisites

Before you start, you need:
- Google account (any gmail account works)
- Access to [Google Cloud Console](https://console.cloud.google.com)
- Backend running locally (`http://localhost:5000`)
- Frontend running locally (`http://localhost:5173`)

---

## 📋 Step 1: Create Google Cloud Project

### 1.1 Go to Google Cloud Console
1. Open: https://console.cloud.google.com
2. Log in with your Google account

### 1.2 Create New Project
1. Click **Select a Project** (top-left)
2. Click **NEW PROJECT**
3. Project name: `MetroEvents` (or any name)
4. Click **CREATE**
5. Wait 1-2 minutes for project to be created
6. Select the new project

### 1.3 Enable Google+ API
1. In left sidebar, go to **APIs & Services** → **Library**
2. Search for **"Google+ API"** (or "Google People API")
3. Click on it
4. Click **ENABLE**
5. Wait for it to enable (1-2 minutes)

---

## 🔑 Step 2: Create OAuth 2.0 Credentials

### 2.1 Create OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen** (left sidebar)
2. Select **External** (for testing)
3. Click **CREATE**
4. Fill in the form:
   - **App name**: `MetroEvents`
   - **User support email**: Your email
   - **Developer contact**: Your email
5. Click **SAVE AND CONTINUE**
6. Skip scopes (click **SAVE AND CONTINUE**)
7. Add test users (optional, click **SAVE AND CONTINUE**)
8. Click **BACK TO DASHBOARD**

### 2.2 Create OAuth Client ID
1. Go to **APIs & Services** → **Credentials** (left sidebar)
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Application type: **Web application**
4. Name: `MetroEvents OAuth Client`
5. Authorized JavaScript origins (add these):
   - `http://localhost:5173`
   - `http://localhost:3000`
6. Authorized redirect URIs (add these):
   - `http://localhost:5000/api/auth/google/callback`
   - `http://localhost:5173/auth/callback`

**IMPORTANT**: No trailing slashes, exact URLs only!

7. Click **CREATE**
8. A popup appears with your credentials
9. Copy the **Client ID** and **Client Secret**
10. Click **DOWNLOAD** to save (backup)

---

## 📝 Step 3: Update Backend Environment

### 3.1 Edit backend/.env

Open `backend/.env` and update:

```env
# Google OAuth
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

**Replace**:
- `YOUR_CLIENT_ID_HERE` with the Client ID from Step 2.2
- `YOUR_CLIENT_SECRET_HERE` with the Client Secret from Step 2.2

**Rules**:
- No quotes around values
- No spaces
- No trailing slashes in URLs
- Exact match with Google Cloud credentials

### 3.2 Example (with fake values)
```env
GOOGLE_CLIENT_ID=12345678-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-aBcDeFgHiJkLmNoPqRsT
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

---

## 🔄 Step 4: Verify Backend Routes

Check that your backend has these routes:

**GET /api/auth/google**
- Initiates OAuth login
- Redirects to Google login page

**GET /api/auth/google/callback**
- Google redirects here after auth
- Creates/updates user in DB
- Returns JWT token

**POST /api/auth/google/callback**
- Alternative endpoint for implicit flow
- Used if frontend sends Google token directly

All routes should be in: `backend/src/routes/auth.js`

---

## ✅ Step 5: Test the Flow

### 5.1 Restart Backend
```bash
# Stop current backend (Ctrl+C)
# Restart it
npm start

# Should see:
# ✓ Server running on port 5000
# ✓ CORS enabled for: http://localhost:5173, http://localhost:3000
```

### 5.2 Test Frontend Login
1. Open frontend: `http://localhost:5173`
2. Look for **"Sign in"** button
3. Click **"Sign in with Google"**
4. Should redirect to Google login page
5. Select your Google account
6. Grant permissions (if asked)
7. Should redirect back to your app
8. Should see logged-in state (user info visible)

### 5.3 Verify User Created
Check MongoDB:
```javascript
// MongoDB Atlas or CLI
db.users.find()
// Should see your user with googleId, email, name, picture
```

---

## 🐛 Troubleshooting

### Issue: "access_denied" or "invalid_client"

**Cause**: Client ID/Secret mismatch

**Fix**:
1. Double-check values in `.env`
2. No extra spaces or quotes
3. Exact match with Google Cloud
4. Restart backend after changing `.env`

### Issue: "Redirect URI mismatch"

**Cause**: URL doesn't match exactly

**Fix**:
1. In Google Cloud Console:
   - Go to **Credentials**
   - Click on your OAuth client
   - Check **Authorized redirect URIs**
   - Should include: `http://localhost:5000/api/auth/google/callback`
2. Check exact spelling:
   - `http` not `https` (for localhost)
   - No trailing slash
   - Port number must be `5000`

### Issue: "Localhost/127.0.0.1 is not allowed"

**Cause**: Google Cloud console might need localhost whitelisted

**Fix**:
1. Go to **OAuth consent screen**
2. Change from "External" to "Internal" (if you're a Google Workspace user)
3. Or add your email as test user in "Test users"

### Issue: Stuck on Google login page

**Cause**: JavaScript origins not whitelisted

**Fix**:
1. Go to **Credentials** in Google Cloud
2. Edit your OAuth client
3. Check **Authorized JavaScript origins**:
   - Should include `http://localhost:5173`
   - Should include `http://localhost:3000`
4. No trailing slashes
5. Save and wait 2-3 minutes

### Issue: User not created in DB

**Cause**: Authentication failed silently

**Fix**:
1. Check backend logs for errors
2. Verify JWT_SECRET is set in `.env`
3. Verify MongoDB connection
4. Check `/api/auth/me` endpoint

### Issue: CORS error

**Cause**: Frontend URL not in CORS whitelist

**Fix**:
1. Verify in `backend/src/server.js`:
   ```javascript
   const corsOptions = {
     origin: [
       'http://localhost:5173',
       'http://localhost:3000',
     ],
   };
   ```
2. Frontend should be one of these URLs

---

## 🔄 Environment Variables Checklist

| Variable | Value | Location |
|----------|-------|----------|
| `GOOGLE_CLIENT_ID` | From Google Cloud | `backend/.env` |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud | `backend/.env` |
| `GOOGLE_CALLBACK_URL` | `http://localhost:5000/api/auth/google/callback` | `backend/.env` |
| `JWT_SECRET` | Any random string | `backend/.env` |
| `MONGODB_URI` | Your MongoDB connection | `backend/.env` |
| `VITE_GOOGLE_CLIENT_ID` | Same as GOOGLE_CLIENT_ID | `frontend/.env` (optional) |
| `VITE_BACKEND_URL` | `http://localhost:5000` | `frontend/.env` |

---

## 🔐 Security Notes

### For Development
- Store secrets in `.env` (git-ignored)
- Never commit `.env` file
- Never share Client Secret publicly

### For Production
1. Create new OAuth client in Google Cloud:
   - Type: Web application
   - Authorized origins: Your production domain
   - Redirect URIs: Your production callback URL

2. Update env variables:
   ```env
   GOOGLE_CLIENT_ID=prod_client_id
   GOOGLE_CLIENT_SECRET=prod_client_secret
   GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
   VITE_BACKEND_URL=https://yourdomain.com
   ```

3. Use environment secrets (Vercel, Render, etc.)

---

## 📊 OAuth Flow Diagram

```
User clicks "Sign in with Google"
          ↓
Frontend redirects to: https://accounts.google.com/o/oauth2/v2/auth
          ↓
User logs in, grants permissions
          ↓
Google redirects to: http://localhost:5000/api/auth/google/callback?code=...
          ↓
Backend exchanges code for access_token (Passport does this)
          ↓
Backend gets user profile (name, email, picture)
          ↓
Backend creates/updates user in MongoDB
          ↓
Backend generates JWT token
          ↓
Backend redirects to: http://localhost:5173/auth/callback?token=...&user=...
          ↓
Frontend stores token in localStorage
          ↓
User is logged in ✅
```

---

## ✅ Verification Checklist

- [ ] Google Cloud project created
- [ ] Google+ API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth client created (type: Web application)
- [ ] JavaScript origins whitelisted (http://localhost:5173, 3000)
- [ ] Redirect URIs set (http://localhost:5000/api/auth/google/callback)
- [ ] Client ID copied to backend/.env
- [ ] Client Secret copied to backend/.env
- [ ] backend/.env updated with all Google variables
- [ ] Backend restarted
- [ ] Frontend loads without errors
- [ ] "Sign in with Google" button visible
- [ ] Click redirects to Google login
- [ ] After login, redirects back to app
- [ ] User info visible (logged in state)
- [ ] User created in MongoDB

---

## 📚 Quick Reference

### Google Cloud Console URLs
- Dashboard: https://console.cloud.google.com
- APIs & Services: https://console.cloud.google.com/apis
- Credentials: https://console.cloud.google.com/apis/credentials
- OAuth Consent: https://console.cloud.google.com/apis/consent

### Local URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Backend Auth Callback: http://localhost:5000/api/auth/google/callback

### Key Endpoints
- GET /api/auth/google - Start OAuth
- GET /api/auth/google/callback - OAuth callback
- POST /api/auth/google/callback - Alternative callback
- GET /api/auth/me - Get current user
- POST /api/auth/logout - Logout

---

## 🎓 How It Works

1. **Frontend** (React): User clicks "Sign in with Google"
2. **Frontend** redirects to Google OAuth page
3. **Google**: User logs in and grants permissions
4. **Google** redirects back to backend with `code`
5. **Backend** (Passport) exchanges `code` for `access_token`
6. **Backend** (Passport) fetches user profile
7. **Backend** saves user to MongoDB
8. **Backend** generates JWT token
9. **Backend** redirects to frontend with token
10. **Frontend** stores token in localStorage
11. **Frontend** uses token for API requests
12. ✅ User is logged in!

---

## 🚀 Next Steps

After successful OAuth setup:
1. Test login/logout flows
2. Verify token is stored in localStorage
3. Check user info is displayed
4. Test protected API endpoints
5. Plan production deployment

---

## 📞 Need Help?

1. Check Google Cloud docs: https://developers.google.com/identity/protocols/oauth2
2. Review error logs in browser console
3. Check backend logs for error details
4. Verify all URLs match exactly (no trailing slashes)
5. Ensure ports are correct (5173 for frontend, 5000 for backend)

---

**Setup Complete! You're ready to use Google Sign-In.**
