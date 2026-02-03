# Metro Events - Architecture Overview

Complete system architecture and data flow diagrams.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        METRO EVENTS SYSTEM                       │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────┐         ┌──────────────────────┐
│   VERCEL FRONTEND    │         │   RENDER BACKEND     │
├──────────────────────┤         ├──────────────────────┤
│ React + Vite         │◄───────►│ Express.js           │
│ - Events Page        │  HTTPS  │ - API Routes         │
│ - Event Details      │         │ - Scraper Service    │
│ - Admin Dashboard    │         │ - Auth Service       │
│ - Auth Flow          │         │ - Email Service      │
│ - Google OAuth       │         │                      │
└──────────────────────┘         └──────────────────────┘
         │                                   │
         │                          ┌────────▼────────┐
         │                          │  MongoDB Atlas   │
         │                          ├──────────────────┤
         └─────────────────────────►│ - Events         │
                                    │ - Users          │
                                    │ - Emails         │
                                    │ - Scraping Logs  │
                                    └──────────────────┘

┌──────────────────────────────┐
│  External Services           │
├──────────────────────────────┤
│ - Google OAuth               │
│ - Eventbrite (Scraping)      │
│ - Timeout Sydney (Scraping)  │
└──────────────────────────────┘
```

---

## Frontend Architecture

```
┌─────────────────────────────────────────┐
│           REACT APPLICATION             │
├─────────────────────────────────────────┤
│                                          │
│  ┌──────────────────────────────────┐  │
│  │       Router                     │  │
│  │  ┌──────────────────────────┐   │  │
│  │  │ HomePage                 │   │  │
│  │  │ - EventCard              │   │  │
│  │  │ - SubscribeModal         │   │  │
│  │  └──────────────────────────┘   │  │
│  │  ┌──────────────────────────┐   │  │
│  │  │ EventDetailPage          │   │  │
│  │  │ - Full event info        │   │  │
│  │  │ - Subscribe button       │   │  │
│  │  └──────────────────────────┘   │  │
│  │  ┌──────────────────────────┐   │  │
│  │  │ DashboardPage            │   │  │
│  │  │ - Admin only             │   │  │
│  │  │ - Event management       │   │  │
│  │  └──────────────────────────┘   │  │
│  │  ┌──────────────────────────┐   │  │
│  │  │ AuthCallbackPage         │   │  │
│  │  │ - Google OAuth handler   │   │  │
│  │  └──────────────────────────┘   │  │
│  └──────────────────────────────────┘  │
│                                          │
│  ┌──────────────────────────────────┐  │
│  │      Global State (Zustand)      │  │
│  │  - authStore (user, token)       │  │
│  └──────────────────────────────────┘  │
│                                          │
│  ┌──────────────────────────────────┐  │
│  │      API Client (Axios)          │  │
│  │  - eventsAPI                     │  │
│  │  - authAPI                       │  │
│  │  - adminAPI                      │  │
│  └──────────────────────────────────┘  │
│                                          │
└─────────────────────────────────────────┘
        │
        │ HTTP/HTTPS
        ▼
    Backend API
```

---

## Backend Architecture

```
┌─────────────────────────────────────────┐
│       EXPRESS.JS SERVER                 │
├─────────────────────────────────────────┤
│                                          │
│  ┌──────────────────────────────────┐  │
│  │    Middleware Stack              │  │
│  │  1. requestLogger                │  │
│  │  2. CORS handler                 │  │
│  │  3. JSON parser                  │  │
│  │  4. mongoSanitize                │  │
│  │  5. rateLimiter                  │  │
│  └──────────────────────────────────┘  │
│                  │                       │
│                  ▼                       │
│  ┌──────────────────────────────────┐  │
│  │    Route Handlers                │  │
│  │  /api/auth/*                     │  │
│  │  /api/events/*                   │  │
│  │  /api/admin/*                    │  │
│  │  /api/emails/*                   │  │
│  └──────────────────────────────────┘  │
│                  │                       │
│                  ▼                       │
│  ┌──────────────────────────────────┐  │
│  │    Controllers/Services          │  │
│  │  - authController                │  │
│  │  - eventController               │  │
│  │  - scraperService                │  │
│  │  - emailService                  │  │
│  └──────────────────────────────────┘  │
│                  │                       │
│                  ▼                       │
│  ┌──────────────────────────────────┐  │
│  │    Database Models               │  │
│  │  - Event                         │  │
│  │  - User                          │  │
│  │  - Email                         │  │
│  │  - ScrapingLog                   │  │
│  └──────────────────────────────────┘  │
│                  │                       │
│                  ▼                       │
│        MongoDB Connection                │
│                                          │
│  ┌──────────────────────────────────┐  │
│  │    Background Jobs               │  │
│  │  - Cron: Scraping (every 6h)     │  │
│  │  - Change detection              │  │
│  │  - Cleanup (90-day TTL)          │  │
│  └──────────────────────────────────┘  │
│                                          │
└─────────────────────────────────────────┘
```

---

## Data Flow: Event Scraping

```
┌─────────────────────────────────────────────────────┐
│  Every 6 hours (Node-Cron triggers)                │
└─────────────────────────────────────────────────────┘
                    │
                    ▼
         ┌──────────────────┐
         │ runScraping()    │
         └──────────────────┘
                    │
        ┌───────────┴────────────┐
        │                        │
        ▼                        ▼
    Eventbrite            Timeout Sydney
    Scraper                Scraper
    (Playwright)           (Playwright)
        │                        │
        └───────────┬────────────┘
                    │
                    ▼
        ┌──────────────────────┐
        │ Parse HTML (Cheerio) │
        └──────────────────────┘
                    │
                    ▼
        ┌──────────────────────┐
        │ For each event:      │
        │ 1. Generate hash     │
        │ 2. Check DB for dup  │
        │ 3. Detect changes    │
        │ 4. Update status     │
        └──────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
        ▼                       ▼
    ┌────────┐          ┌────────────┐
    │ NEW    │          │ UPDATED    │
    │ Event  │          │ Event      │
    │ Insert │          │ Update     │
    └────────┘          └────────────┘
        │                    │
        └────────┬───────────┘
                 │
                 ▼
        ┌──────────────────────┐
        │ Log Results to DB    │
        │ - eventsAdded        │
        │ - eventsUpdated      │
        │ - eventsRemoved      │
        │ - status             │
        └──────────────────────┘
                 │
                 ▼
        ┌──────────────────────┐
        │ Mark old as INACTIVE │
        │ (not found in 48h)   │
        └──────────────────────┘
```

---

## Data Flow: User Event Subscription

```
User on Event Page
        │
        ▼
  Click "Get Tickets"
        │
        ▼
  SubscribeModal opens
        │
        ▼
  User enters:
  - Email
  - Consent checkbox
        │
        ▼
  Form submit handler
        │
        ▼
  POST /api/events/:id/subscribe
        │
        ├─ Validate email
        │
        ├─ Validate consent
        │
        ├─ Check for duplicates
        │
        ├─ Create Email record
        │   {
        │     email,
        │     consentGiven,
        │     eventId,
        │     status: 'submitted',
        │     verificationToken,
        │     ipAddress,
        │     userAgent
        │   }
        │
        └─ Return success
                 │
                 ▼
        Frontend shows success
                 │
                 ▼
        Modal closes (2s delay)
```

---

## Data Flow: Admin Actions

```
Admin Dashboard
        │
        ├─ View all events
        │  GET /api/admin/events
        │  └─ Display in table
        │
        ├─ Manual trigger scrape
        │  POST /api/admin/scrape
        │  └─ Runs in background
        │
        ├─ Import event
        │  POST /api/admin/events/:id/import
        │  ├─ Set importedAt
        │  ├─ Set importedBy (user ID)
        │  └─ Update status
        │
        ├─ Delete event
        │  DELETE /api/admin/events/:id
        │  └─ Remove from DB
        │
        ├─ View scraping logs
        │  GET /api/admin/scraping-logs
        │  └─ Display history
        │
        └─ View dashboard stats
           GET /api/admin/dashboard
           └─ Return:
              {
                totalEvents,
                newEvents,
                updatedEvents,
                totalSubscribers,
                importedEvents,
                recentScrapingLogs
              }
```

---

## Database Schema Relationships

```
┌─────────────┐
│    User     │
├─────────────┤
│ _id         │
│ googleId    │
│ email       │
│ name        │
│ role        │
└─────────────┘
      │
      │ (importedBy)
      │
┌─────────────┐          ┌──────────────┐
│    Event    │◄────────►│    Email     │
├─────────────┤          ├──────────────┤
│ _id         │ (ref)    │ _id          │
│ title       │ eventId  │ email        │
│ dateTime    │          │ eventId (ref)│
│ venue       │          │ consentGiven │
│ sourceName  │          │ status       │
│ sourceURL   │          └──────────────┘
│ status      │
│ hash        │
│ importedBy  │◄────────── User._id
│ importedAt  │
└─────────────┘

┌──────────────────┐
│  ScrapingLog     │
├──────────────────┤
│ _id              │
│ sourceName       │
│ eventsFound      │
│ eventsAdded      │
│ eventsUpdated    │
│ eventsRemoved    │
│ status           │
│ startTime        │
│ endTime          │
│ duration         │
└──────────────────┘
```

---

## Authentication Flow

```
┌────────────────────────────────┐
│  User clicks "Sign in"         │
└────────────────────────────────┘
              │
              ▼
┌────────────────────────────────┐
│  Redirect to Google OAuth       │
│  https://accounts.google.com/   │
│  o/oauth2/v2/auth?...          │
└────────────────────────────────┘
              │
              ▼
┌────────────────────────────────┐
│  User logs in with Google       │
└────────────────────────────────┘
              │
              ▼
┌────────────────────────────────┐
│  Google redirects to            │
│  http://localhost:5173/         │
│  auth/callback#access_token=... │
└────────────────────────────────┘
              │
              ▼
┌────────────────────────────────┐
│  AuthCallbackPage handles       │
│  1. Extract token from URL      │
│  2. Call Google API for user    │
│  3. Send to backend             │
└────────────────────────────────┘
              │
              ▼
┌────────────────────────────────┐
│  POST /api/auth/google/callback │
│  {                             │
│    googleId,                   │
│    email,                      │
│    name,                       │
│    picture                     │
│  }                             │
└────────────────────────────────┘
              │
      ┌───────┴────────┐
      │                │
      ▼                ▼
   ┌──────┐         ┌──────────┐
   │ New? │         │ Existing?│
   └──────┘         └──────────┘
      │                │
      ▼                ▼
  Create User      Update lastLogin
      │                │
      └────────┬───────┘
               │
               ▼
    Generate JWT Token
    (exp: 30 days)
               │
               ▼
    Return {token, user}
               │
               ▼
    Frontend stores in localStorage
               │
               ▼
    Set auth header for all requests:
    Authorization: Bearer TOKEN
```

---

## Request/Response Flow

```
Frontend Request:
┌────────────────────────┐
│ GET /api/events?limit=20
├────────────────────────┤
│ Headers:               │
│ - Authorization: Bearer TOKEN (optional)
│ - Content-Type: application/json
└────────────────────────┘
         │
         ▼
Backend Processing:
┌────────────────────────┐
│ 1. Receive request     │
│ 2. Parse JSON          │
│ 3. Verify token (if)   │
│ 4. Validate params     │
│ 5. Query database      │
│ 6. Process data        │
└────────────────────────┘
         │
         ▼
Backend Response:
┌────────────────────────┐
│ {                      │
│   success: true,       │
│   data: [...],         │
│   pagination: {...}    │
│ }                      │
│ Status: 200 OK         │
└────────────────────────┘
         │
         ▼
Frontend Handling:
┌────────────────────────┐
│ 1. Check status code   │
│ 2. Handle errors       │
│ 3. Update state        │
│ 4. Re-render UI        │
│ 5. Show data           │
└────────────────────────┘
```

---

## Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│              PRODUCTION DEPLOYMENT                     │
└────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│  vercel.com      │         │  render.com      │
├──────────────────┤         ├──────────────────┤
│ Frontend Deploy  │         │ Backend Deploy   │
│ - Auto deploy    │         │ - Auto deploy    │
│ - on: git push   │         │ - on: git push   │
│ - CDN dist       │         │ - Dyno server    │
│ - Environment    │         │ - Environment    │
│   variables      │         │   variables      │
│ - Custom domain  │         │ - Custom domain  │
└──────────────────┘         └──────────────────┘
        │                           │
        │ HTTPS                     │ HTTPS
        └───────────┬───────────────┘
                    │
                    ▼
        ┌──────────────────────┐
        │  mongodb.com/atlas   │
        ├──────────────────────┤
        │ Database Cluster     │
        │ - M0 Free tier       │
        │ - Auto backup        │
        │ - Replication (3)    │
        │ - IP whitelist       │
        │ - Credentials        │
        └──────────────────────┘

Also connected:
- Google OAuth (for auth)
- GitHub (for deployments)
```

---

## Component Hierarchy

```
App
├── Router
│   ├── Navbar
│   │   ├── GoogleAuthButton
│   │   └── Navigation Links
│   │
│   ├── HomePage
│   │   ├── Search Bar
│   │   ├── Filter Buttons
│   │   ├── EventCard (multiple)
│   │   │   ├── Image
│   │   │   ├── Title
│   │   │   ├── Date/Time
│   │   │   ├── Venue
│   │   │   └── Action Buttons
│   │   ├── SubscribeModal
│   │   │   ├── Email Input
│   │   │   ├── Consent Checkbox
│   │   │   └── Submit Button
│   │   └── Pagination
│   │
│   ├── EventDetailPage
│   │   ├── Image
│   │   ├── Title
│   │   ├── Details (Date, Location, etc)
│   │   ├── Description
│   │   ├── CTA Buttons
│   │   └── SubscribeModal
│   │
│   ├── DashboardPage (Admin only)
│   │   ├── Stats Cards
│   │   ├── Action Buttons
│   │   ├── Filters
│   │   ├── Events Table
│   │   │   ├── Table Headers
│   │   │   ├── Table Rows
│   │   │   └── Action Buttons
│   │   └── Pagination
│   │
│   ├── AuthCallbackPage
│   │   └── Loading spinner
│   │
│   └── NotFoundPage
│       └── 404 Message
```

---

## State Management

```
Zustand Store (authStore)
├── user
│   ├── id
│   ├── email
│   ├── name
│   ├── picture
│   └── role
├── token (JWT)
├── isAuthenticated
├── isLoading
├── setUser()
├── logout()
├── initialize()
└── setLoading()

Local State
├── HomePage
│   ├── events (list)
│   ├── isLoading
│   ├── searchTerm
│   ├── category filter
│   └── pagination
├── EventCard
│   ├── isHovered
├── SubscribeModal
│   ├── email
│   ├── consentGiven
│   ├── isLoading
│   ├── isSuccess
│   └── error
└── DashboardPage
    ├── dashboard (stats)
    ├── events (admin list)
    ├── isLoading
    ├── filter
    └── isScraping
```

---

## Cron Job Timeline

```
00:00 - Run scrape (every 6 hours)
06:00 - Run scrape
12:00 - Run scrape
18:00 - Run scrape
(+hourly checks for cleanup)

Each scrape:
1. Connect to Eventbrite
2. Parse events
3. Check for changes
4. Update database
5. Log results
6. Cleanup old records
```

---

**Architecture Version**: 1.0 | **Last Updated**: Feb 2, 2025
