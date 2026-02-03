# Getting Started - Metro Events

Quick setup guide to get the application running locally in 10 minutes.

---

## Prerequisites

Before you start, make sure you have:

- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **npm** >= 9.0.0 (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **MongoDB Atlas** account (free tier: [signup](https://www.mongodb.com/cloud/atlas))
- **Google OAuth credentials** ([setup guide](#google-oauth-setup))

---

## Step 1: Clone & Setup

```bash
# Navigate to your desired directory
cd ~/projects

# Clone the repository (replace with your repo URL)
git clone https://github.com/YOUR_USERNAME/metro-events.git
cd metro-events

# Install all dependencies
npm install
```

---

## Step 2: MongoDB Atlas Setup (5 min)

### 2.1 Create MongoDB Cluster

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up or log in
3. Click "Create a Project" → Name it `metro-events`
4. Click "Create Deployment"
5. Choose **Free M0 tier**
6. Select **region**: Asia-Pacific (Sydney closest)
7. Click "Create Deployment"

### 2.2 Configure Database User

1. In the left sidebar, click "Database Access"
2. Click "Add New Database User"
3. Use **Username/Password** authentication
4. Set credentials:
   ```
   Username: metro_admin
   Password: YourStrongPassword123! (save this!)
   ```
5. Grant Role: **Atlas Admin**
6. Click "Add User"

### 2.3 Allow IP Access

1. In left sidebar, click "Network Access"
2. Click "Add IP Address"
3. For **development**: Add your current IP (or click "Add Current IP")
4. For **production**: Add `0.0.0.0/0` (allow all IPs)
5. Click "Confirm"

### 2.4 Get Connection String

1. Go back to "Deployment" in left sidebar
2. Click "Connect" button
3. Choose "Connect your application"
4. Select **Node.js** driver
5. Copy the connection string
6. It will look like:
   ```
   mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/?retryWrites=true&w=majority
   ```

---

## Step 3: Google OAuth Setup (5 min)

### 3.1 Create Google Cloud Project

1. Go to https://console.cloud.google.com
2. Click project dropdown → "New Project"
3. Name: `metro-events`
4. Click "Create"
5. Wait ~1 minute for project to be created

### 3.2 Enable OAuth API

1. In the left sidebar, click "APIs & Services" → "Library"
2. Search for `"Google+ API"` or `"OAuth 2.0"`
3. Click "Google+ API"
4. Click "Enable"

### 3.3 Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted to create consent screen first:
   - Click "Create Consent Screen"
   - Choose "External"
   - Fill basic info (app name, user support email)
   - Click "Save and Continue"
   - Skip scopes, click "Save and Continue"
   - Skip test users, click "Save and Continue"
4. Go back to "Credentials"
5. Click "Create Credentials" → "OAuth client ID"
6. Choose "Web application"
7. Under "Authorized redirect URIs", add:
   ```
   http://localhost:5173
   http://localhost:5173/auth/callback
   http://localhost:5000/api/auth/google/callback
   ```
8. Click "Create"
9. Copy your **Client ID** and **Client Secret**

---

## Step 4: Configure Environment Variables

### 4.1 Backend Configuration

```bash
# Navigate to backend folder
cd backend

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# nano .env (or use your preferred editor)
```

Update these values in `backend/.env`:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events?retryWrites=true&w=majority

GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

JWT_SECRET=your_super_secret_key_change_this_in_production

VERCEL_FRONTEND_URL=http://localhost:5173

SCRAPE_INTERVAL_HOURS=6
SCRAPE_TIMEOUT_MS=30000

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4.2 Frontend Configuration

```bash
# Navigate to frontend folder
cd ../frontend

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# nano .env (or use your preferred editor)
```

Update these values in `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
```

---

## Step 5: Seed Sample Data

```bash
# From backend folder
npm run seed

# You should see:
# ✓ Seeded 6 events
# ✓ Seeded admin user: admin@metroevent.com
```

This creates sample events in your database and an admin user for testing.

---

## Step 6: Start the Application

### Option A: Run Both Frontend & Backend Together

```bash
# From root directory
cd ../..
npm run dev

# This will start:
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

### Option B: Run Separately (Terminal Windows)

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

---

## Step 7: Test the Application

1. **Open Frontend**: http://localhost:5173
2. **Test Google Login**:
   - Click "Sign in" button
   - Log in with your Google account
   - You'll be redirected back to home page
3. **Browse Events**:
   - You should see 6 sample events
   - Try searching and filtering
4. **Subscribe to Event**:
   - Click "Get Tickets" on any event
   - Enter your email and consent
   - You should see success message
5. **Admin Dashboard** (if you used the seeded admin user):
   - You may need to be an admin to access `/dashboard`
   - For testing, you can add your user as admin in MongoDB

---

## Troubleshooting

### "Cannot find module" errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### MongoDB connection fails

- Check connection string in `.env`
- Verify IP is whitelisted in MongoDB Atlas Network Access
- Test connection: `mongosh "YOUR_CONNECTION_STRING"`

### Google OAuth redirects aren't working

- Check that redirect URIs match exactly (including http/https and trailing slashes)
- Clear browser cookies and try again
- Verify Client ID and Secret are correct

### Port 5000 or 5173 already in use

```bash
# Change port in backend
PORT=5001 npm run dev

# Or change in frontend vite.config.js
# server: { port: 5174 }
```

### Events not loading

1. Check backend is running: `curl http://localhost:5000/health`
2. Check database connection: Look at backend logs
3. Verify sample data was seeded: `npm run seed` again

---

## Project Structure

```
metro-events/
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Scraping, auth
│   │   └── middleware/     # Error, auth, logging
│   ├── scripts/            # Seed data, manual scrape
│   ├── .env               # Backend config (create from .env.example)
│   └── package.json
│
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand state
│   │   ├── lib/           # API client
│   │   └── styles/        # CSS
│   ├── .env              # Frontend config (create from .env.example)
│   └── package.json
│
├── .env.example           # Root env template
├── package.json           # Root workspace config
├── GETTING_STARTED.md     # This file
├── DEPLOYMENT_GUIDE.md    # Production deployment
└── README.md              # Full documentation
```

---

## What's Next?

- **Explore the code**: Check out component examples in `frontend/src/components/`
- **Test the API**: Use curl or Postman to test endpoints at `http://localhost:5000/api/`
- **Customize events**: Modify sample data in `backend/scripts/seedData.js`
- **Deploy**: Follow [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for production

---

## Common Commands

```bash
# Seed sample data
npm run seed

# Run scraper manually
npm run scrape

# Frontend development
cd frontend && npm run dev

# Backend development
cd backend && npm run dev

# Build for production
npm run build

# View logs
npm run dev   # Shows real-time logs
```

---

## Key Features to Try

✅ **Search & Filter**: Use the search bar on home page
✅ **Event Details**: Click event card to see full details
✅ **Subscribe**: Get email updates for events
✅ **Admin Dashboard**: `/dashboard` (if logged in as admin)
✅ **Google OAuth**: Sign in with Google account

---

## Support

If you encounter issues:

1. **Check logs**: Look at terminal output for error messages
2. **Verify setup**: Ensure all env variables are set correctly
3. **Test connectivity**: Run `curl http://localhost:5000/health`
4. **Check docs**: See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for more details

---

**You're all set!** 🎉 Start building amazing features on top of Metro Events.

---

Last updated: Feb 2, 2025
