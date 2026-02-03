# Metro Events - Deployment Checklist

**Complete step-by-step checklist for production deployment**

---

## Pre-Deployment (Local Testing)

- [ ] Clone repository locally
- [ ] Run `npm install`
- [ ] Copy `.env.example` files to `.env`
- [ ] Configure local environment variables
- [ ] Run `npm run seed` for sample data
- [ ] Run `npm run dev` and verify no errors
- [ ] Test all pages load correctly
- [ ] Test Google OAuth login flow
- [ ] Test event subscription
- [ ] Test admin dashboard (if admin user)
- [ ] Test manual scrape trigger
- [ ] Verify no console errors
- [ ] Check responsive design on mobile
- [ ] Test in production build locally: `npm run build && npm run preview`

---

## GitHub Setup

- [ ] Create GitHub repository
- [ ] Initialize git: `git init`
- [ ] Add remote: `git remote add origin <url>`
- [ ] Commit all files: `git add . && git commit -m "Initial commit"`
- [ ] Push to main: `git push -u origin main`
- [ ] Verify all files on GitHub
- [ ] Set repository to public (for deployment visibility)

---

## MongoDB Atlas Setup

### Create & Configure Cluster

- [ ] Go to mongodb.com/cloud/atlas
- [ ] Sign in or create account
- [ ] Create new project: `metro-events`
- [ ] Create cluster:
  - [ ] Choose M0 (free tier)
  - [ ] Select region: Asia-Pacific (Sydney)
  - [ ] Wait for cluster creation (~5 minutes)
- [ ] Create database user:
  - [ ] Go to "Database Access"
  - [ ] Add user: `metro_admin`
  - [ ] Generate strong password (save it!)
  - [ ] Grant role: "Atlas Admin"
- [ ] Configure IP whitelist:
  - [ ] Go to "Network Access"
  - [ ] Add IP for development (your current IP)
  - [ ] Add `0.0.0.0/0` for production (or restrict to Render IP)
- [ ] Get connection string:
  - [ ] Click "Connect" on cluster
  - [ ] Choose "Connect your application"
  - [ ] Select Node.js
  - [ ] Copy connection string
  - [ ] Format: `mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events`
- [ ] Test connection locally (optional):
  - [ ] Install MongoDB Compass (desktop tool)
  - [ ] Paste connection string
  - [ ] Verify connection works

---

## Google OAuth Setup

### Create Google Cloud Project

- [ ] Go to console.cloud.google.com
- [ ] Create new project: `metro-events`
- [ ] Wait for project creation (~1 minute)
- [ ] Enable Google+ API:
  - [ ] Go to "APIs & Services" → "Library"
  - [ ] Search for "Google+ API"
  - [ ] Click "Enable"
- [ ] Create OAuth consent screen:
  - [ ] Go to "APIs & Services" → "OAuth consent screen"
  - [ ] Choose "External"
  - [ ] Fill required fields (app name, support email)
  - [ ] Save and continue (skip optional fields)
  - [ ] Add test user (your email)
- [ ] Create OAuth credentials:
  - [ ] Go to "Credentials"
  - [ ] "Create Credentials" → "OAuth client ID"
  - [ ] Choose "Web application"
  - [ ] Add authorized redirect URIs:
    - [ ] `http://localhost:5173`
    - [ ] `http://localhost:5173/auth/callback`
    - [ ] `http://localhost:5000/api/auth/google/callback`
    - [ ] (Will add production URLs after deployment)
  - [ ] Create and save credentials
- [ ] Copy credentials:
  - [ ] Save Client ID
  - [ ] Save Client Secret

---

## Backend Deployment (Render)

### Connect GitHub to Render

- [ ] Go to render.com
- [ ] Sign up or log in with GitHub
- [ ] Grant access to GitHub repositories

### Create Web Service

- [ ] Click "New +" → "Web Service"
- [ ] Select `metro-events` repository
- [ ] Connect repository
- [ ] Configure service:
  - [ ] Name: `metro-events-api`
  - [ ] Environment: `Node`
  - [ ] Region: `Singapore` (closest to Sydney)
  - [ ] Build Command: `cd backend && npm install`
  - [ ] Start Command: `cd backend && npm start`
  - [ ] Plan: `Free` (or `Starter` for production)
- [ ] Add environment variables:
  - [ ] Click "Environment"
  - [ ] Add each variable:
    ```
    NODE_ENV=production
    PORT=5000
    MONGODB_URI=mongodb+srv://metro_admin:PASSWORD@cluster.mongodb.net/metro-events
    GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
    GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET
    GOOGLE_CALLBACK_URL=https://YOUR_RENDER_URL.onrender.com/api/auth/google/callback
    JWT_SECRET=GENERATE_STRONG_RANDOM_STRING
    VERCEL_FRONTEND_URL=https://YOUR_VERCEL_URL.vercel.app
    SCRAPE_INTERVAL_HOURS=6
    SCRAPE_TIMEOUT_MS=30000
    RATE_LIMIT_WINDOW_MS=900000
    RATE_LIMIT_MAX_REQUESTS=100
    ```
- [ ] Click "Create Web Service"
- [ ] Wait for deployment (~3 minutes)
- [ ] Verify deployment:
  - [ ] Copy Render URL (e.g., `https://metro-events-api.onrender.com`)
  - [ ] Test: `curl https://metro-events-api.onrender.com/health`
  - [ ] Should return: `{"status":"ok","timestamp":"..."}`

### Update Render URL

- [ ] Get your Render URL from dashboard
- [ ] Save it for next steps

---

## Frontend Deployment (Vercel)

### Connect GitHub to Vercel

- [ ] Go to vercel.com
- [ ] Sign up or log in with GitHub
- [ ] Grant access to GitHub repositories

### Import Project

- [ ] Click "Import Project"
- [ ] Select `metro-events` repository
- [ ] Configure:
  - [ ] Framework: `Vite`
  - [ ] Root directory: `frontend`
  - [ ] Build command: `npm run build`
  - [ ] Output directory: `dist`
- [ ] Add environment variables:
  - [ ] Click "Environment Variables"
  - [ ] Add:
    ```
    VITE_BACKEND_URL=https://YOUR_RENDER_URL.onrender.com
    VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
    ```
- [ ] Click "Deploy"
- [ ] Wait for deployment (~2 minutes)
- [ ] Verify deployment:
  - [ ] Copy Vercel URL (e.g., `https://metro-events.vercel.app`)
  - [ ] Visit URL in browser
  - [ ] Check for any errors in console
  - [ ] Test Google login button
  - [ ] Test event loading

### Update Vercel URL

- [ ] Get your Vercel URL from dashboard
- [ ] Save it for next steps

---

## Post-Deployment Configuration

### Update Google OAuth Redirect URIs

- [ ] Go to Google Cloud Console
- [ ] Go to "APIs & Services" → "Credentials"
- [ ] Edit OAuth client
- [ ] Add production redirect URIs:
  - [ ] `https://YOUR_VERCEL_URL.vercel.app`
  - [ ] `https://YOUR_VERCEL_URL.vercel.app/auth/callback`
  - [ ] `https://YOUR_RENDER_URL.onrender.com/api/auth/google/callback`
- [ ] Save changes

### Update Backend Environment Variables

- [ ] Go to Render dashboard
- [ ] Go to your web service settings
- [ ] Update environment variables:
  - [ ] `GOOGLE_CALLBACK_URL=https://YOUR_RENDER_URL.onrender.com/api/auth/google/callback`
  - [ ] `VERCEL_FRONTEND_URL=https://YOUR_VERCEL_URL.vercel.app`
- [ ] Click "Save"
- [ ] Trigger redeploy (or just wait for next push)

### Update Frontend Environment Variables

- [ ] Go to Vercel dashboard
- [ ] Go to project settings
- [ ] Update environment variables:
  - [ ] `VITE_BACKEND_URL=https://YOUR_RENDER_URL.onrender.com`
- [ ] Trigger redeploy or commit to trigger auto-deploy

---

## Production Testing

### Verify Backend

- [ ] Test health endpoint:
  ```bash
  curl https://YOUR_RENDER_URL.onrender.com/health
  ```
- [ ] Test events API:
  ```bash
  curl https://YOUR_RENDER_URL.onrender.com/api/events?limit=5
  ```
- [ ] Check logs in Render dashboard
- [ ] Verify database connection works
- [ ] Test scheduled scraping (check logs after 6 hours)

### Verify Frontend

- [ ] Visit https://YOUR_VERCEL_URL.vercel.app
- [ ] Check page loads without errors
- [ ] Open browser DevTools → Console (should be clean)
- [ ] Test Google login flow
- [ ] Verify events load correctly
- [ ] Test search and filtering
- [ ] Test event subscription
- [ ] Test event details page
- [ ] Verify responsive design on mobile

### Verify Integration

- [ ] Frontend communicates with backend
- [ ] Google OAuth redirects correctly
- [ ] Events display with data from backend
- [ ] Email subscriptions save to database
- [ ] Admin can access dashboard (set role in MongoDB)

---

## Database Verification

- [ ] Check MongoDB Atlas:
  - [ ] Collections exist: Event, User, Email, ScrapingLog
  - [ ] Sample data exists
  - [ ] Subscriptions are being saved
- [ ] Check indexes:
  - [ ] Events indexes created
  - [ ] User indexes created
  - [ ] Email indexes created

---

## Security Verification

- [ ] HTTPS is enforced on all URLs
- [ ] Environment variables are private (not in git)
- [ ] CORS is restricted to Vercel domain
- [ ] Rate limiting is active
- [ ] JWT_SECRET is strong
- [ ] Google credentials are secret
- [ ] MongoDB password is strong
- [ ] No sensitive data in git history: `git log --oneline`

---

## Performance Verification

- [ ] Page loads in < 3 seconds
- [ ] Events API responds in < 500ms
- [ ] No console errors or warnings
- [ ] Images load correctly
- [ ] Animations are smooth
- [ ] No memory leaks (check DevTools)

---

## Monitoring Setup

### Render Logs

- [ ] Go to Render dashboard
- [ ] View "Logs" tab daily
- [ ] Check for errors or warnings
- [ ] Monitor resource usage

### Vercel Analytics

- [ ] Go to Vercel dashboard
- [ ] Check deployment status
- [ ] Monitor build times
- [ ] Check performance metrics

### MongoDB Atlas Monitoring

- [ ] Go to MongoDB Atlas
- [ ] Check "Monitoring" tab
- [ ] Monitor query performance
- [ ] Watch for connection issues

---

## Backup & Maintenance

- [ ] Enable MongoDB auto-backups (default: on)
- [ ] Set up alerts for backend errors
- [ ] Set up alerts for database issues
- [ ] Keep GitHub repository backed up (GitHub handles this)
- [ ] Document all credentials in secure location
- [ ] Plan for periodic security reviews

---

## Optional Enhancements

- [ ] Set up custom domain for Vercel
- [ ] Set up custom domain for Render
- [ ] Enable SSL/TLS (already enabled on Vercel/Render)
- [ ] Set up error tracking (Sentry, Rollbar)
- [ ] Set up analytics (Google Analytics)
- [ ] Set up email notifications (SendGrid, Mailgun)
- [ ] Configure automated backups (MongoDB Atlas)
- [ ] Set up CI/CD pipeline (GitHub Actions)

---

## Final Checklist

### Before Going Live

- [ ] All tests passed
- [ ] No console errors in production
- [ ] All environment variables configured
- [ ] Database backups enabled
- [ ] Monitoring set up
- [ ] Error tracking ready
- [ ] Team notified of deployment
- [ ] DNS updated (if custom domain)

### Day 1 Production

- [ ] Monitor logs closely
- [ ] Check error rates
- [ ] Verify user logins work
- [ ] Test critical flows manually
- [ ] Monitor database performance
- [ ] Monitor API response times
- [ ] Be ready to rollback if needed

### Week 1 Production

- [ ] Review all logs
- [ ] Check user feedback
- [ ] Monitor performance trends
- [ ] Verify scheduled jobs run
- [ ] Confirm backup strategy works
- [ ] Update documentation

---

## Rollback Plan

If issues occur:

1. **Quick Fix (code issue)**
   - Fix code locally
   - Commit to GitHub
   - Render/Vercel auto-deploy
   - Monitor logs

2. **Revert Deployment**
   - Go to Vercel → Deployments → Choose previous
   - Go to Render → "Restart" or point to previous commit
   - Verify rollback works

3. **Database Recovery**
   - MongoDB Atlas auto-backups available
   - Can restore to point-in-time
   - Contact MongoDB support if needed

---

## Success Criteria

✅ Deployment is successful when:

- [ ] Frontend loads at https://YOUR_VERCEL_URL.vercel.app
- [ ] Backend responds at https://YOUR_RENDER_URL.onrender.com/health
- [ ] Events load and display correctly
- [ ] Google OAuth login works
- [ ] Email subscriptions save successfully
- [ ] Admin dashboard functions correctly
- [ ] No errors in browser console
- [ ] No errors in backend logs
- [ ] Database backups are active
- [ ] All team members can access

---

## Post-Deployment Handoff

- [ ] Document all URLs (Frontend, Backend, MongoDB)
- [ ] Share environment variables with team (via secure method)
- [ ] Create admin account for team
- [ ] Train team on admin dashboard
- [ ] Document monitoring processes
- [ ] Establish on-call support rotation
- [ ] Schedule regular security reviews
- [ ] Plan for scaling (if needed)

---

## Support Contacts

- **Vercel Support**: https://vercel.com/help
- **Render Support**: https://render.com/docs
- **MongoDB Atlas Support**: https://docs.mongodb.com/
- **Google Cloud Support**: https://cloud.google.com/support

---

## Timeline

| Step | Time | Status |
|------|------|--------|
| Local setup | 10 min | |
| MongoDB setup | 10 min | |
| Google OAuth setup | 10 min | |
| Render backend deploy | 10 min | |
| Vercel frontend deploy | 10 min | |
| Post-deploy config | 15 min | |
| Testing & verification | 20 min | |
| **Total** | **85 min** | |

---

## Troubleshooting

### Deployment Fails

1. Check Render/Vercel logs for error messages
2. Verify environment variables are correct
3. Verify GitHub has all files
4. Try manual redeploy
5. Check git push succeeded

### Backend Not Responding

1. Check Render service is running
2. Check logs for startup errors
3. Verify MongoDB connection
4. Check firewall/IP whitelist
5. Restart service on Render

### Frontend Shows Errors

1. Check browser console for errors
2. Verify environment variables in Vercel
3. Check if backend URL is correct
4. Clear browser cache and cookies
5. Try incognito/private window

### Events Not Loading

1. Test backend API directly: `curl https://your-backend/api/events`
2. Check MongoDB connection in Render logs
3. Verify CORS configuration
4. Check frontend is making correct request
5. Check admin dashboard logs

---

**Deployment Checklist Version**: 1.0  
**Last Updated**: Feb 2, 2025  
**Estimated Time**: 85 minutes

✅ Ready to deploy!
