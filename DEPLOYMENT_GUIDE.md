# Metro Events - Deployment Guide

Production-ready deployment for Vercel (Frontend), Render (Backend), and MongoDB Atlas (Database).

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [MongoDB Atlas Setup](#mongodb-atlas-setup)
3. [Google OAuth Setup](#google-oauth-setup)
4. [Backend Deployment (Render)](#backend-deployment-render)
5. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
6. [Environment Configuration](#environment-configuration)
7. [Testing](#testing)

---

## Prerequisites

- Git account (GitHub)
- Render account (https://render.com)
- Vercel account (https://vercel.com)
- MongoDB Atlas account (https://www.mongodb.com/cloud/atlas)
- Google Cloud Console access for OAuth

---

## MongoDB Atlas Setup

### 1. Create Project
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up or log in
3. Create a new project: `metro-events`

### 2. Create Cluster
1. Click "Create" in the Clusters section
2. Choose free tier (M0)
3. Select region (closest to Sydney: Asia-Pacific)
4. Create cluster

### 3. Setup Database User
1. Go to Database Access
2. Click "Add New Database User"
3. Use username/password authentication
4. Set username: `metro_admin`
5. Set strong password (save this!)
6. Grant role: Atlas Admin

### 4. Configure IP Whitelist
1. Go to Network Access
2. Click "Add IP Address"
3. For development: Add current IP
4. For production: Add `0.0.0.0/0` (or specific IP ranges)

### 5. Get Connection String
1. Click "Connect" on cluster
2. Choose "Connect your application"
3. Select Node.js driver
4. Copy connection string
5. Replace `<username>`, `<password>`, and `metro-events` placeholder

**Format:**
```
mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events
```

---

## Google OAuth Setup

### 1. Google Cloud Console
1. Go to https://console.cloud.google.com
2. Create new project: `metro-events`
3. Wait for creation to finish

### 2. Enable OAuth
1. Go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click "Enable"

### 3. Create OAuth Credentials
1. Go to "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Choose "Web application"
4. Add Authorized redirect URIs:

**Development:**
```
http://localhost:5173
http://localhost:5000/api/auth/google/callback
```

**Production:**
```
https://your-vercel-app.vercel.app
https://your-render-app.onrender.com/api/auth/google/callback
```

5. Copy Client ID and Client Secret

---

## Backend Deployment (Render)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Metro Events MERN app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/metro-events.git
git push -u origin main
```

### 2. Create Render Service
1. Go to https://render.com and sign in
2. Click "New +" > "Web Service"
3. Connect GitHub account
4. Select `metro-events` repository
5. Configure:
   - **Name:** `metro-events-api`
   - **Environment:** Node
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
   - **Plan:** Free (or Starter for production)

### 3. Add Environment Variables
In Render dashboard, go to service settings and add:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=https://your-render-app.onrender.com/api/auth/google/callback
JWT_SECRET=generate_a_long_random_string_here
VERCEL_FRONTEND_URL=https://your-vercel-app.vercel.app
```

### 4. Deploy
- Push to GitHub (Render auto-deploys on push)
- Or manually trigger deploy in Render dashboard

### 5. Verify
```bash
curl https://your-render-app.onrender.com/health
```

---

## Frontend Deployment (Vercel)

### 1. Vercel Setup
1. Go to https://vercel.com and sign in with GitHub
2. Click "Import Project"
3. Select GitHub repository `metro-events`
4. Choose "frontend" as root directory

### 2. Configure Build Settings
- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### 3. Add Environment Variables
```env
VITE_BACKEND_URL=https://your-render-app.onrender.com
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### 4. Deploy
1. Click "Deploy"
2. Wait for deployment to finish
3. You'll get a URL like: `https://metro-events.vercel.app`

### 5. Update Backend CORS
In Render environment variables, update:
```env
VERCEL_FRONTEND_URL=https://metro-events.vercel.app
```

And re-deploy backend on Render.

---

## Environment Configuration

### Backend (.env)
```env
# Environment
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events

# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_CALLBACK_URL=https://your-render-app.onrender.com/api/auth/google/callback

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this

# CORS
VERCEL_FRONTEND_URL=https://your-vercel-app.vercel.app

# Scraping
SCRAPE_INTERVAL_HOURS=6
SCRAPE_TIMEOUT_MS=30000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env)
```env
VITE_BACKEND_URL=https://your-render-app.onrender.com
VITE_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
```

---

## Testing

### 1. Local Testing
```bash
# Terminal 1 - Backend
cd backend && npm install && npm run dev

# Terminal 2 - Frontend
cd frontend && npm install && npm run dev

# Visit http://localhost:5173
```

### 2. API Testing
```bash
# Health check
curl http://localhost:5000/health

# Get events
curl http://localhost:5000/api/events?limit=5

# Admin dashboard (requires token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/admin/dashboard
```

### 3. Production Testing
1. Visit `https://your-vercel-app.vercel.app`
2. Test Google login
3. Search events
4. Subscribe to event
5. Test admin dashboard (must be admin user)

---

## Troubleshooting

### Build Failures
- Check Node version: `node --version` (>= 18)
- Clear cache: Delete `node_modules` and `package-lock.json`
- Check logs: Render and Vercel provide detailed logs

### CORS Errors
- Verify `VERCEL_FRONTEND_URL` in backend env
- Check `VITE_BACKEND_URL` in frontend env
- Clear browser cache and cookies

### MongoDB Connection
- Verify IP whitelist includes Render IP
- Test connection string locally: `mongosh "CONNECTION_STRING"`
- Check database user credentials

### Google OAuth Not Working
- Verify redirect URIs match exactly
- Check Client ID/Secret are correct
- Clear browser cookies and try again

---

## Performance Optimization

### Backend
- Enable response compression (Render auto)
- Implement caching with Redis (optional)
- Monitor database queries

### Frontend
- Check bundle size: `npm run build`
- Enable code splitting
- Optimize images
- Lazy load routes

---

## Monitoring & Logs

### Render Logs
- Dashboard > Service > "Logs" tab
- Real-time server logs

### Vercel Logs
- Dashboard > Project > "Deployments" tab
- Build and runtime logs

### Database Monitoring
- MongoDB Atlas > Monitoring
- Query performance, connection stats

---

## Security Checklist

- [ ] Environment variables are secret in all platforms
- [ ] JWT_SECRET is changed from default
- [ ] CORS origin is restricted to frontend URL
- [ ] MongoDB IP whitelist is configured
- [ ] Google OAuth credentials are correct
- [ ] No sensitive data in version control
- [ ] HTTPS is enabled (automatic on Vercel/Render)
- [ ] Rate limiting is active
- [ ] Database user has minimal required permissions

---

## Scaling & Maintenance

### Scaling Backend
- Upgrade Render plan from Free > Starter > Professional
- Enable auto-scaling if available
- Monitor CPU and memory usage

### Scaling Database
- Upgrade MongoDB Atlas cluster tier
- Enable sharding for large datasets
- Use connection pooling

### Maintenance
- Regular database backups (MongoDB Atlas auto-backup)
- Monitor scraping logs for failures
- Review error logs weekly
- Keep dependencies updated

---

## Support & Resources

- [Render Docs](https://render.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [MongoDB Atlas Docs](https://docs.mongodb.com/atlas/)
- [Express Docs](https://expressjs.com/)
- [React Docs](https://react.dev)

---

**Last Updated:** Feb 2, 2025
