# MongoDB Connection Setup Guide

## 🚨 Problem Fixed

**Code was looking for:** `MONGO_URI`  
**Your .env.example defines:** `MONGODB_URI`  
**Result:** MongoDB connection undefined → buffering timeout → crash

✅ **CODE UPDATED:** database.js now uses `MONGODB_URI`

---

## ✅ What You Need To Do

### Step 1: Get Your MongoDB Atlas Connection String

1. Go to: https://cloud.mongodb.com/
2. Sign in to your MongoDB Atlas account
3. Click "Connect" on your cluster
4. Choose "Connect your application"
5. Copy the connection string (looks like):
```
mongodb+srv://username:password@cluster0.abc.mongodb.net/database_name?retryWrites=true&w=majority
```

### Step 2: Update Your .env File

Open `backend/.env` and add:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.abc.mongodb.net/metroevents?retryWrites=true&w=majority
```

**Important:**
- Replace `username` with your MongoDB user
- Replace `password` with your MongoDB password
- Keep the database name as `metroevents`
- No quotes needed
- No spaces around `=`

### Step 3: Whitelist Your IP in MongoDB Atlas

1. Go to MongoDB Atlas Dashboard
2. Click "Network Access" in the left menu
3. Click "Add IP Address"
4. Enter: `0.0.0.0/0` (allows all IPs - safe for local dev)
5. Click "Confirm"

**For Production:** Use only your server's IP address instead of 0.0.0.0

### Step 4: Create Database (If Needed)

1. In MongoDB Atlas, go to "Databases"
2. Click "Create Database"
3. Name it: `metroevents`
4. Click "Create"

---

## ✅ Test the Connection

After updating `.env`:

```bash
cd backend
npm run dev
```

**Expected Success Output:**
```
🔄 Attempting MongoDB connection...
✓ MongoDB connected successfully
✓ Database: metroevents
✓ Host: cluster0.abc.mongodb.net
✓ Server running on port 5000
```

**If you see this, you're all set!** ✨

---

## ❌ Troubleshooting

### Error: "MONGODB_URI is not defined"
- **Cause:** .env file not created or MONGODB_URI not set
- **Fix:** Create `backend/.env` with your connection string

### Error: "connect ECONNREFUSED"
- **Cause:** MongoDB Atlas cluster is not running
- **Fix:** Start your cluster in MongoDB Atlas dashboard

### Error: "authentication failed"
- **Cause:** Wrong username or password
- **Fix:** Double-check credentials in MongoDB Atlas → Database Users

### Error: "IP address not whitelisted"
- **Cause:** Your IP is blocked in MongoDB Atlas
- **Fix:** Add `0.0.0.0/0` to Network Access in MongoDB Atlas

### Error: "buffering timed out"
- **Cause:** Connection string is wrong or network issue
- **Fix:** 
  1. Copy connection string again from MongoDB Atlas
  2. Test your internet connection
  3. Try restarting MongoDB cluster

---

## 📋 Environment Variables Reference

Your complete `backend/.env` should have:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb+srv://username:password@cluster0.abc.mongodb.net/metroevents?retryWrites=true&w=majority

# JWT (for sessions)
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Frontend
VITE_BACKEND_URL=http://localhost:5000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
ADMIN_EMAIL=admin@metroevent.com

# Scraping
SCRAPE_INTERVAL_HOURS=6
RUN_SCRAPER_ON_START=false

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

Only `MONGODB_URI` is **required** to get started. Others are optional.

---

## 🎯 Next Steps

1. **Get connection string from MongoDB Atlas** (5 min)
2. **Add MONGODB_URI to backend/.env** (1 min)
3. **Whitelist your IP in MongoDB Atlas** (2 min)
4. **Run `npm run dev`** (1 min)
5. **See demo events auto-populate** (automatic)

**Total time:** < 10 minutes

---

## ✨ After It Works

Once MongoDB connects successfully:

1. Backend logs will show: `✓ MongoDB connected successfully`
2. Visit: `http://localhost:3000`
3. You'll see 5 demo Sydney events auto-populate
4. Everything works! 🎉

---

## 🔗 Useful Links

- **MongoDB Atlas:** https://cloud.mongodb.com/
- **MongoDB Connection Docs:** https://docs.mongodb.com/drivers/node/current/quick-start/
- **Connection String Format:** https://docs.mongodb.com/manual/reference/connection-string/

---

## 📞 Still Having Issues?

Check:
- [ ] Connection string copied correctly (no typos)
- [ ] Username and password correct
- [ ] IP address whitelisted (0.0.0.0 for dev)
- [ ] Database name is `metroevents`
- [ ] .env file is in `backend/` folder
- [ ] No spaces around `=` in .env
- [ ] No quotes in connection string
- [ ] MongoDB cluster is running

If still stuck, contact MongoDB support: https://www.mongodb.com/support

---

**Status:** ✅ Code fixed, ready for your connection string

**Next:** Add MONGODB_URI to backend/.env and restart `npm run dev`
