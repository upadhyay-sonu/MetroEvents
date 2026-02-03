# Metro Events - Sydney Event Discovery Platform

A production-ready MERN stack application that scrapes, displays, and manages Sydney events with zero runtime errors.

![Status](https://img.shields.io/badge/status-production--ready-green)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

✨ **Event Scraping**
- Automated web scraping from multiple event sources (Eventbrite, Timeout Sydney)
- Intelligent change detection (new, updated, inactive events)
- Scheduled scraping every 6 hours
- Automatic hash-based deduplication

🎨 **Ultra-Luxury UI**
- Dark glassmorphism design with gradient accents
- Smooth Framer Motion animations
- Responsive layout (mobile-first)
- Loading skeletons and empty states
- Tailwind CSS + ShadCN UI components

🔐 **Authentication & Authorization**
- Google OAuth 2.0 integration
- JWT-based session management
- Admin dashboard with protected routes
- Role-based access control

📊 **Admin Dashboard**
- Event management (view, edit, import, delete)
- Scraping logs and statistics
- Subscriber management
- Manual scrape triggering
- Real-time statistics

✉️ **Email Management**
- Event subscription system
- Email verification
- Unsubscribe functionality
- Consent tracking

---

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **GSAP** - Advanced animations
- **Zustand** - State management
- **Axios** - HTTP client

### Backend
- **Node.js & Express.js** - Server
- **MongoDB & Mongoose** - Database
- **Playwright & Cheerio** - Web scraping
- **Node-Cron** - Job scheduling
- **JWT** - Authentication
- **Passport.js** - OAuth

### Deployment
- **Vercel** - Frontend hosting
- **Render** - Backend hosting
- **MongoDB Atlas** - Database hosting

---

## Quick Start

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB Atlas account
- Google OAuth credentials

### Local Development

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure environment variables (see .env.example)

# Start dev servers
npm run dev

# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

### Environment Variables

See `.env.example` for all required variables:

```env
# Required for backend
MONGODB_URI=mongodb+srv://...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
JWT_SECRET=your_secret_key

# Required for frontend
VITE_BACKEND_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=...
```

---

## Project Structure

```
metro-events/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & passport config
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Auth, error handling, logging
│   │   ├── services/        # Scraping, email logic
│   │   └── server.js        # Express app entry
│   ├── scripts/             # Seed data, manual scrape
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Zustand stores
│   │   ├── lib/             # API client
│   │   ├── utils/           # Helpers
│   │   ├── styles/          # Global CSS
│   │   ├── App.jsx          # Main app
│   │   └── main.jsx         # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── .env.example             # Environment template
├── DEPLOYMENT_GUIDE.md      # Step-by-step deployment
└── README.md               # This file
```

---

## API Endpoints

### Events (Public)
```
GET    /api/events                    # List events with filters
GET    /api/events/:id                # Get event details
POST   /api/events/:id/subscribe      # Subscribe to event
GET    /api/events/stats/summary      # Event statistics
```

### Authentication
```
POST   /api/auth/google/callback      # Google OAuth callback
GET    /api/auth/me                   # Get current user
POST   /api/auth/logout               # Logout
```

### Admin (Protected)
```
GET    /api/admin/events              # List all events (admin)
PATCH  /api/admin/events/:id          # Update event
DELETE /api/admin/events/:id          # Delete event
POST   /api/admin/events/:id/import   # Import event
POST   /api/admin/scrape              # Trigger manual scrape
GET    /api/admin/scraping-logs       # View scraping logs
GET    /api/admin/subscribers         # View email subscribers
GET    /api/admin/dashboard           # Dashboard stats
```

### Emails
```
GET    /api/emails/verify/:token      # Verify email
POST   /api/emails/unsubscribe/:id    # Unsubscribe
```

---

## Scraping System

### How It Works
1. **Scheduled Job**: Runs every 6 hours (configurable)
2. **Multi-Source**: Scrapes Eventbrite, Timeout Sydney, etc.
3. **Change Detection**: Hashes event data to detect updates
4. **Status Tracking**: New, Updated, Active, Inactive states
5. **Auto-Cleanup**: Removes inactive events after 90 days

### Data Collected
- Title, Description
- Date/Time, End Date
- Venue, Address, City
- Category
- Image URL
- Source Name & URL
- Last Scraped Timestamp

### Manual Scraping
```bash
# Backend
npm run scrape

# Or via admin API
curl -X POST http://localhost:5000/api/admin/scrape \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Production Deployment

### Quick Deployment

1. **Backend → Render**
   - Push to GitHub
   - Connect Render to GitHub
   - Set environment variables
   - Deploy (auto on push)

2. **Frontend → Vercel**
   - Connect Vercel to GitHub
   - Set environment variables
   - Deploy (auto on push)

3. **Database → MongoDB Atlas**
   - Create cluster
   - Configure IP whitelist
   - Add database user

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions.

---

## Error Handling

### Backend
- Global error handler middleware
- Validation error responses
- JWT/Auth error handling
- 404 Not Found responses
- Graceful failure in scraping

### Frontend
- Try-catch in async operations
- Loading states on all requests
- User-friendly error messages
- Fallback UI components
- Console error logging (dev only)

### Monitoring
- Render logs for backend
- Vercel logs for frontend
- MongoDB Atlas monitoring
- Scraping failure alerts

---

## Performance & Optimization

### Frontend
- Code splitting with React Router
- Lazy loading components
- Image optimization
- Minified CSS/JS (Vite)
- Gzip compression (Vercel auto)

### Backend
- Database indexing on frequent queries
- Response compression middleware
- Rate limiting (100 req/15min)
- Request timeouts
- Connection pooling (MongoDB)

### Database
- Composite indexes for common queries
- TTL index for auto-cleanup
- Sparse indexes for optional fields

---

## Security Features

✅ CORS configuration
✅ Rate limiting
✅ Data sanitization (mongo-sanitize)
✅ JWT authentication
✅ Environment variable protection
✅ Secure password hashing (bcrypt)
✅ HTTPS in production
✅ SQL injection prevention

---

## Testing

### Local Testing
```bash
# Run dev servers
npm run dev

# Test endpoints
curl http://localhost:5000/health
curl http://localhost:5000/api/events?limit=5

# Admin endpoints (requires token)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/admin/dashboard
```

### Deployment Testing
1. Visit frontend URL
2. Test Google login
3. Search and filter events
4. Subscribe to event
5. Access admin dashboard (admin users only)
6. Test manual scrape trigger

---

## Contributing

1. Create feature branch: `git checkout -b feature/name`
2. Make changes
3. Commit: `git commit -am 'Add feature'`
4. Push: `git push origin feature/name`
5. Open Pull Request

---

## License

MIT License - See LICENSE file for details

---

## Support

For issues and questions:
- Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- Review error logs on Render/Vercel
- Check MongoDB Atlas monitoring
- Open GitHub issue

---

## Changelog

### v1.0.0 (Feb 2, 2025)
- Initial release
- Event scraping system
- Admin dashboard
- Google OAuth
- Production-ready deployment

---

**Built with ❤️ for Sydney's event community**
