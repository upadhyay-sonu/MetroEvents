# 💻 Command Reference - Google OAuth Setup

Quick commands to get OAuth working.

---

## 🎯 One-Minute Setup

### 1. Update backend/.env

**File**: `backend/.env`

**Add these 3 lines**:
```env
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### 2. Restart Backend

```bash
# Stop current backend (Ctrl+C in terminal)
npm run dev
```

### 3. Test

```
Open: http://localhost:5173
Click: "Sign in with Google"
```

---

## 📋 All Available Commands

### Development

```bash
# Backend development
cd backend
npm run dev

# Frontend development
cd frontend
npm run dev

# Both (from root)
npm run dev
```

### Scripts

```bash
# Run scraper manually
cd backend
npm run scrape

# Seed database (if available)
cd backend
npm run seed

# Build for production
npm run build
```

### Testing

```bash
# Test API health
curl http://localhost:5000/health

# Get events
curl http://localhost:5000/api/events

# Check current user
curl http://localhost:5000/api/auth/me

# Start OAuth (opens in browser)
curl http://localhost:5000/api/auth/google
```

---

## 🔧 Environment File Locations

### Backend .env
```
C:\Users\Sonuu\Desktop\MetroEvents\backend\.env
```

### Frontend .env (optional)
```
C:\Users\Sonuu\Desktop\MetroEvents\frontend\.env
```

---

## 📁 Key Files

### Backend OAuth
```bash
# Config
backend/src/config/passport.js

# Routes
backend/src/routes/auth.js

# Models
backend/src/models/User.js

# Middleware
backend/src/middleware/auth.js

# Server
backend/src/server.js
```

### Frontend Auth
```bash
# Components
frontend/src/components/GoogleAuthButton.jsx

# Pages
frontend/src/pages/AuthCallbackPage.jsx

# Store
frontend/src/store/authStore.js
```

---

## 🚀 Full Startup Sequence

### Terminal 1: Backend

```bash
cd MetroEvents/backend
npm install                    # If needed
npm run dev
```

**Wait for**:
```
✓ MongoDB connected successfully
✓ Google OAuth strategy configured
✓ Server running on port 5000
```

### Terminal 2: Frontend

```bash
cd MetroEvents/frontend
npm install                    # If needed
npm run dev
```

**Wait for**:
```
VITE v5.x.x ready in XXX ms

➜  Local:   http://localhost:5173/
```

---

## 🔐 Environment Variables Reference

### Required (must have)
```env
GOOGLE_CLIENT_ID=xxxx
GOOGLE_CLIENT_SECRET=xxxx
MONGODB_URI=xxxx
JWT_SECRET=xxxx
```

### Optional (have defaults)
```env
PORT=5000
NODE_ENV=development
VITE_BACKEND_URL=http://localhost:5000
```

### Not Used Yet
```env
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

---

## 🧪 Testing Commands

### Test Backend Health
```bash
curl http://localhost:5000/health
```

**Expected Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Get Events
```bash
curl http://localhost:5000/api/events
```

### Test OAuth Endpoint
```bash
curl http://localhost:5000/api/auth/google
```

**Expected**: Redirect to Google (or error if not configured)

---

## 🔍 Monitoring

### Backend Logs

Watch for:
```
✓ Google OAuth strategy configured    → Credentials loaded
✓ Server running on port 5000         → Server started
✓ MongoDB connected successfully      → Database ready
⚠️  Google OAuth not configured        → Credentials missing
```

### Browser Console (Frontend)

Check for:
- No red errors
- Network requests to `/api/auth/google`
- Token in localStorage

### MongoDB

Check events:
```javascript
db.events.find()
```

Check users:
```javascript
db.users.find()
```

---

## 🆘 Troubleshooting Commands

### Check Node Version
```bash
node --version
# Should be: v18.0.0 or higher
```

### Check npm Version
```bash
npm --version
# Should be: 9.0.0 or higher
```

### Check Port 5000 (Backend)
```bash
# Windows PowerShell
netstat -ano | findstr :5000

# If in use, change PORT in .env
```

### Check Port 5173 (Frontend)
```bash
# Windows PowerShell
netstat -ano | findstr :5173

# If in use, will auto-increment to 5174
```

### Restart MongoDB

```bash
# If connection fails
# Verify MongoDB Atlas connection string in .env
# Or restart MongoDB service

# Windows:
net start MongoDB          # If MongoDB service installed
```

### Clear Node Modules (Nuclear Option)

```bash
# Backend
cd backend
rm -r node_modules
npm install

# Frontend
cd frontend
rm -r node_modules
npm install
```

---

## 📊 Startup Checklist

```bash
✓ npm run dev               # Start backend
✓ npm run dev:frontend      # Start frontend (in another terminal)
✓ MongoDB connected         # Check logs
✓ OAuth strategy configured # Check logs
✓ http://localhost:5173     # Frontend loads
✓ Sign in button visible    # See login button
✓ Click redirects to Google # OAuth flow starts
```

---

## 🎯 Common Mistakes

### ❌ Forgot to Restart Backend After Changing .env
```bash
# WRONG: Just save .env
# RIGHT: Stop (Ctrl+C) and run npm run dev again
```

### ❌ Added Quotes to .env Values
```bash
# WRONG:
GOOGLE_CLIENT_ID="your-client-id"

# RIGHT:
GOOGLE_CLIENT_ID=your-client-id
```

### ❌ Spaces Around = Sign
```bash
# WRONG:
GOOGLE_CLIENT_ID = your-client-id

# RIGHT:
GOOGLE_CLIENT_ID=your-client-id
```

### ❌ Wrong Redirect URL
```bash
# WRONG:
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# RIGHT:
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

---

## 🎓 Learning Path

### First Time Setup
1. Read: `SETUP_NOW.md` (1 page)
2. Run: `npm run dev` (backend)
3. Run: `npm run dev:frontend` (another terminal)
4. Add credentials to `.env`
5. Restart backend
6. Test in browser

### Verify Everything Works
1. Check backend logs for errors
2. Check frontend loads
3. Click "Sign in with Google"
4. Complete Google login
5. Should see logged-in state

### Deep Dive (Optional)
1. Read: `GOOGLE_OAUTH_SETUP.md`
2. Read: `AUTHENTICATION_COMPLETE.md`
3. Understand the flow
4. Review code in `backend/src/routes/auth.js`

---

## 🚀 Production Deployment

### Before Deploying

```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd backend
npm run build

# Or from root:
npm run build
```

### Environment Variables for Production

```env
# Google (Production credentials)
GOOGLE_CLIENT_ID=prod-client-id
GOOGLE_CLIENT_SECRET=prod-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback

# Database
MONGODB_URI=your-production-db

# JWT
JWT_SECRET=strong-random-key

# Frontend
VITE_BACKEND_URL=https://yourdomain.com
```

---

## 📞 Quick Help

**Backend crashed?**
```bash
npm run dev
# Check error message
# Add credentials to .env if needed
# Restart
```

**Frontend doesn't load?**
```bash
# Check port 5173
npm run dev:frontend
# Should show local URL
```

**Can't access events?**
```bash
curl http://localhost:5000/api/events
# Should return JSON array
```

**OAuth endpoint not working?**
```bash
curl http://localhost:5000/api/auth/google
# Should redirect or show error with instructions
```

---

## 💾 Files to Commit to Git

### Commit
```bash
git add backend/src/routes/auth.js
git add backend/src/config/passport.js
git add backend/src/server.js
git add *.md
git commit -m "feat: complete google oauth implementation"
```

### Do NOT Commit
```bash
backend/.env              # Keep secret!
frontend/.env             # Keep secret!
node_modules/             # Ignored by .gitignore
```

---

## 🎉 You're Ready!

All commands you need:

1. **Setup**: Add credentials to `backend/.env`
2. **Start**: `npm run dev` (backend) + `npm run dev:frontend` (frontend)
3. **Test**: Open `http://localhost:5173` and click login
4. **Deploy**: Set production env vars and deploy

**That's it!**

---

**Questions? Check documentation files in root folder.**
