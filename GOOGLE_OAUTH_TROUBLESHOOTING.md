# 🔧 Google OAuth Troubleshooting Guide

Comprehensive solutions for common Google OAuth issues.

---

## 🚨 Error Reference

### 1. "invalid_client" or "access_denied"

**What it means**: Google doesn't recognize your credentials

**Checklist**:
- [ ] GOOGLE_CLIENT_ID matches Google Cloud exactly
- [ ] GOOGLE_CLIENT_SECRET matches Google Cloud exactly
- [ ] No extra spaces in `.env`
- [ ] No quotes around values
- [ ] Backend restarted after `.env` changes

**To fix**:
1. Go to Google Cloud Console → Credentials
2. Click your OAuth client
3. Copy exact Client ID and Client Secret
4. Update `backend/.env`:
   ```env
   GOOGLE_CLIENT_ID=PASTE_EXACT_VALUE
   GOOGLE_CLIENT_SECRET=PASTE_EXACT_VALUE
   ```
5. Restart backend: `npm start`

---

### 2. "redirect_uri_mismatch"

**What it means**: URL doesn't match Google Cloud settings

**Checklist**:
- [ ] Authorized redirect URI is: `http://localhost:5000/api/auth/google/callback`
- [ ] No trailing slash
- [ ] No extra spaces
- [ ] Port is 5000, not 3000
- [ ] Protocol is `http` not `https` (for localhost)

**To fix**:
1. Google Cloud Console → Credentials
2. Edit your OAuth client
3. **Authorized redirect URIs** should include:
   ```
   http://localhost:5000/api/auth/google/callback
   ```
4. No other variations
5. Click Save
6. Wait 2-3 minutes

---

### 3. JavaScript origin "localhost" is not allowed

**What it means**: Google blocks localhost for your specific client

**Checklist**:
- [ ] Authorized JavaScript origins include: `http://localhost:5173`
- [ ] Authorized JavaScript origins include: `http://localhost:3000`
- [ ] No trailing slashes
- [ ] Protocol is `http` not `https`

**To fix**:
1. Google Cloud Console → Credentials
2. Edit your OAuth client
3. **Authorized JavaScript origins** should include:
   ```
   http://localhost:5173
   http://localhost:3000
   ```
4. Click Save
5. Wait 2-3 minutes
6. Clear browser cache (Ctrl+Shift+Delete)
7. Try again

---

### 4. "The OAuth client was not found"

**What it means**: Client ID is invalid or deleted

**Checklist**:
- [ ] Client ID exists in Google Cloud (not deleted)
- [ ] Client ID is correct in `.env`
- [ ] No typos in Client ID

**To fix**:
1. Create new OAuth client:
   - Google Cloud → Credentials
   - Click **+ CREATE CREDENTIALS** → **OAuth client ID**
   - Type: **Web application**
   - Name: `MetroEvents`
2. Add authorized origins and redirect URIs
3. Copy new Client ID and Secret to `backend/.env`
4. Restart backend

---

### 5. Stuck on Google login page

**What it means**: Frontend can't reach Google or request is malformed

**Checklist**:
- [ ] VITE_GOOGLE_CLIENT_ID is set in frontend (or hardcoded correctly)
- [ ] Client ID is valid (not expired)
- [ ] Browser allows popups
- [ ] No CORS errors in console

**To fix**:
1. Open browser console (F12)
2. Check for errors
3. If CORS error: Check backend CORS settings
4. If "client not found": Re-check Client ID
5. Refresh page and try again

---

### 6. CORS error after clicking Google Sign-In

**What it means**: Backend CORS doesn't allow frontend origin

**Checklist**:
- [ ] Frontend URL matches CORS origins in `backend/src/server.js`
- [ ] CORS credentials: true
- [ ] Allowed methods include GET, POST, OPTIONS

**To fix**:
1. Check `backend/src/server.js`:
   ```javascript
   const corsOptions = {
     origin: [
       'http://localhost:5173',
       'http://localhost:3000',
     ],
     credentials: true,
   };
   ```
2. Make sure your frontend URL is in the list
3. Restart backend
4. Hard refresh frontend (Ctrl+Shift+R)

---

### 7. Callback redirects but user not logged in

**What it means**: OAuth succeeded but token not stored

**Checklist**:
- [ ] Backend generates JWT token (check logs)
- [ ] Token passed in redirect URL
- [ ] Frontend stores token in localStorage
- [ ] authStore correctly saves token

**To fix**:
1. Check backend logs: `npm start`
2. Look for: `✓ User created` or `✓ User found`
3. Check browser console (F12) for JS errors
4. Check if token appears in URL after redirect
5. Check localStorage: Open DevTools → Application → Local Storage

---

### 8. "User not found" on /api/auth/me

**What it means**: Token is valid but user was deleted from DB

**Checklist**:
- [ ] MongoDB is running and connected
- [ ] User document exists in `users` collection
- [ ] JWT is valid (not expired)

**To fix**:
1. Login again (creates new user)
2. Or manually add user to MongoDB
3. Check MongoDB connection: `npm start` should show "✓ MongoDB connected"

---

### 9. Token expires after login

**What it means**: JWT token was created with short expiry

**Checklist**:
- [ ] Token expiry in `auth.js`: `{ expiresIn: '30d' }`
- [ ] Is correct in both routes

**To fix**:
1. In `backend/src/routes/auth.js`:
   ```javascript
   const token = jwt.sign(
     { id, email, role },
     process.env.JWT_SECRET,
     { expiresIn: '30d' }  // Change if needed
   );
   ```
2. Restart backend

---

### 10. "Cannot read property 'emails'" in logs

**What it means**: Google profile doesn't have email

**Checklist**:
- [ ] User granted email permission
- [ ] User has email on Google account

**To fix**:
1. Ensure scope includes `email`:
   ```javascript
   passport.authenticate('google', {
     scope: ['profile', 'email'],
   })
   ```
2. Ask user to accept email permission
3. Try again

---

## 🧪 Step-by-Step Diagnostic

### Test 1: Check Google Cloud Credentials

```bash
# In browser, go to:
https://console.cloud.google.com/apis/credentials

# Verify:
✓ OAuth client exists
✓ Type is "Web application"
✓ Client ID visible (copy it)
✓ Client Secret visible (copy it)
```

### Test 2: Verify Backend .env

```bash
# Open backend/.env and check:
✓ GOOGLE_CLIENT_ID=... (no quotes, no spaces)
✓ GOOGLE_CLIENT_SECRET=... (no quotes, no spaces)
✓ GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
✓ JWT_SECRET=... (any random string)
✓ MONGODB_URI=... (your MongoDB connection)
```

### Test 3: Backend Health Check

```bash
# In terminal:
npm start

# Verify in logs:
✓ Server running on port 5000
✓ Environment: development
✓ MongoDB connected
✓ CORS enabled for: http://localhost:5173
```

### Test 4: Test Backend OAuth Endpoint

```bash
# In browser, go to:
http://localhost:5000/api/auth/google

# Should redirect to Google login page
# If error: Check Google Cloud credentials
```

### Test 5: Check Frontend Env

```bash
# frontend/.env should have:
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
VITE_BACKEND_URL=http://localhost:5000
```

### Test 6: Test Frontend Login

```bash
# Go to frontend:
http://localhost:5173

# Click "Sign in with Google"
# Should redirect to Google login
```

### Test 7: Check Browser Console

```
Press F12 in browser
Go to Console tab
Look for:
✓ No red errors
✓ Check for network tab - should see POST to /api/auth/google/callback
```

### Test 8: Check MongoDB

```javascript
// In MongoDB or CLI:
db.users.find()
// Should see your user document
```

---

## 📋 Common Error Messages & Fixes

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `invalid_client` | Wrong credentials | Verify Client ID and Secret |
| `redirect_uri_mismatch` | URL doesn't match | Check authorized redirect URIs |
| `access_denied` | User denied permission | User clicked "Don't allow" |
| `invalid_scope` | Wrong scope requested | Use `profile email` scopes |
| `localhost not allowed` | Localhost not whitelisted | Add to authorized origins |
| `Failed to get user info` | Email not shared | User denied email permission |
| `CORS error` | Frontend not in CORS list | Add frontend URL to CORS origins |
| `Cannot read emails` | No email in profile | Request email scope |
| `401 unauthorized` | Invalid JWT token | Login again to get new token |
| `User not found` | User deleted from DB | Login again to create user |

---

## 🔍 Advanced Debugging

### Enable Passport Debug Logging

Add to `backend/src/config/passport.js`:

```javascript
import debug from 'debug';
const passportDebug = debug('passport');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      passportDebug('Profile:', profile);
      // ... rest of strategy
    }
  )
);

// To enable: DEBUG=passport npm start
```

Then run:
```bash
DEBUG=passport npm start
```

### Check Network Requests

1. Open browser DevTools (F12)
2. Go to **Network** tab
3. Click "Sign in with Google"
4. Look for requests:
   - `accounts.google.com` - Should succeed (200)
   - `/api/auth/google/callback` - Should redirect (302)
5. Click on request to see details
6. Look for error response

### Check Response Headers

In Network tab:
1. Click on `/api/auth/google/callback` request
2. Go to **Response** tab
3. Check for `Location:` header (should have redirect URL)
4. Check for `Set-Cookie:` header (session cookie)

---

## 🚀 Quick Reset

If everything is broken:

**Step 1**: Delete old OAuth client in Google Cloud
```
Google Cloud Console → Credentials
Click trash icon on your OAuth client
Delete it
```

**Step 2**: Create new OAuth client
```
Click + CREATE CREDENTIALS → OAuth client ID
Type: Web application
Authorized origins: http://localhost:5173, http://localhost:3000
Redirect URIs: http://localhost:5000/api/auth/google/callback
Copy new Client ID and Secret
```

**Step 3**: Update backend/.env
```
GOOGLE_CLIENT_ID=NEW_CLIENT_ID
GOOGLE_CLIENT_SECRET=NEW_CLIENT_SECRET
```

**Step 4**: Restart everything
```bash
# Stop backend (Ctrl+C)
npm start

# In another terminal:
npm run dev:frontend
```

**Step 5**: Clear browser
```
F12 → Application → Local Storage → Clear all
Close DevTools
Hard refresh (Ctrl+Shift+R)
```

**Step 6**: Test again
```
Click "Sign in with Google"
Should work now
```

---

## ✅ Final Checklist

- [ ] Google OAuth client created (type: Web)
- [ ] Client ID copied to backend/.env
- [ ] Client Secret copied to backend/.env
- [ ] Authorized JavaScript origins set in Google Cloud
- [ ] Authorized redirect URIs set in Google Cloud
- [ ] Backend restarted after .env changes
- [ ] No trailing slashes in any URLs
- [ ] CORS origins include frontend URL
- [ ] JWT_SECRET set in backend/.env
- [ ] MongoDB connected
- [ ] Browser cache cleared
- [ ] Click "Sign in with Google" redirects to Google login
- [ ] After Google login, redirects back to app
- [ ] User info displayed (logged in state)
- [ ] Token in localStorage (check DevTools)
- [ ] User in MongoDB (check with query)

---

## 🎓 Understanding the Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Frontend redirects to: https://accounts.google.com/o/oauth2/v2/auth?...
   ↓
3. User logs in at Google
   ↓
4. Google redirects to: http://localhost:5000/api/auth/google/callback?code=ABC123
   ↓
5. Backend Passport exchanges code for access_token
   ↓
6. Passport requests user profile from Google
   ↓
7. Backend creates/updates user in MongoDB
   ↓
8. Backend generates JWT token
   ↓
9. Backend redirects to: http://localhost:5173/auth/callback?token=XYZ789
   ↓
10. Frontend extracts token from URL
   ↓
11. Frontend stores token in localStorage
   ↓
12. Frontend redirects to dashboard
   ↓
13. ✅ User is logged in!
```

---

## 📞 Still Stuck?

1. **Check all logs**:
   - Browser console (F12)
   - Backend terminal output
   - MongoDB logs

2. **Verify exact values**:
   - Client ID: No spaces, exact copy
   - Client Secret: No spaces, exact copy
   - URLs: No trailing slashes, exact match

3. **Try fresh setup**:
   - Delete OAuth client
   - Create new one
   - Update credentials
   - Restart everything

4. **Test endpoints directly**:
   - `http://localhost:5000/api/auth/google` (should redirect to Google)
   - `http://localhost:5000/health` (should return {"status":"ok"})

5. **Check Google OAuth docs**: https://developers.google.com/identity/protocols/oauth2

---

**You've got this! OAuth will work once all URLs and credentials match exactly.**
