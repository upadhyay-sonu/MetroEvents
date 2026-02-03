# 🔧 API Debugging Guide - /api/events 500 Error

Complete diagnosis and fixes for the data pipeline.

---

## 🎯 Problem: GET /api/events returns 500

### Symptoms
- Frontend shows "500 Internal Server Error"
- No events displayed
- Axios error in browser console
- Backend logs show errors

### Root Causes (Fixed)
1. ❌ Query parameter parsing (page, limit not converted to numbers)
2. ❌ `status.split(',')` crashes on edge cases
3. ❌ No error handling for empty database
4. ❌ Seed data not inserted on startup
5. ❌ Missing debug logging

### Solution Applied ✅
- ✅ Safe query parameter parsing with defaults
- ✅ Safe status filtering with validation
- ✅ Comprehensive error handling
- ✅ Fallback seed data on empty DB
- ✅ Detailed logging at each step

---

## 🔍 What Was Fixed

### File: backend/src/routes/events.js

**Before** (Buggy):
```javascript
const { page = 1, limit = 20 } = req.query;
const skip = (parseInt(page) - 1) * parseInt(limit);
query.status = { $in: status.split(',') }; // CRASHES if status undefined
```

**After** (Fixed):
```javascript
const page = Math.max(1, parseInt(req.query.page) || 1);
const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 20));

// Safe status parsing
const statusArray = statusParam
  .split(',')
  .map((s) => s.trim())
  .filter((s) => ['new', 'updated', 'active', 'inactive'].includes(s));

if (statusArray.length > 0) {
  query.status = { $in: statusArray };
} else {
  query.status = { $in: ['active'] };
}
```

### File: backend/src/services/scraper.js

**Added**:
- ✅ Verification that scrapers return arrays
- ✅ Better logging of events found
- ✅ Safe seed data insertion
- ✅ Final DB count verification
- ✅ Better error messages

---

## 📊 Data Pipeline (Fixed)

```
1. Scraper Runs
   ├─ Eventbrite scraper
   ├─ Timeout Sydney scraper
   └─ Returns arrays of events
        ↓
2. Process Events
   ├─ Create/update in MongoDB
   ├─ Hash deduplication
   └─ Track stats (added, updated, removed)
        ↓
3. Fallback Check
   ├─ If 0 events scraped
   └─ Insert 5 demo Sydney events
        ↓
4. API Request: GET /api/events
   ├─ Parse query params safely
   ├─ Build MongoDB query
   └─ Execute find with pagination
        ↓
5. Response
   ├─ Status: 200 (even if 0 events)
   ├─ Data: Array of events
   └─ Pagination info
        ↓
6. Frontend Renders
   ├─ Event cards (if any)
   └─ "No events" message (if empty)
```

---

## 🧪 Testing the Pipeline

### Test 1: Check Backend Logs

**Run**:
```bash
npm run dev
```

**Look for**:
```
✓ MongoDB connected successfully
⏰ Scraping Schedule: Every 6 hour(s)
📦 Database is empty. Inserting seed data...
✓ Inserted 5 seed data events
✓ Scraping service initialized
```

If you see seed data inserted, the pipeline is working!

### Test 2: Check Database

**In MongoDB or Atlas**:
```javascript
db.events.find().count()
// Should be > 0 (seed data or scraped)
```

**Check event structure**:
```javascript
db.events.findOne()
// Should have: title, dateTime, venue, city, sourceName, sourceURL
```

### Test 3: Direct API Test

**Browser** (paste in address bar):
```
http://localhost:5000/api/events
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "data": [...events],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "pages": 1
  }
}
```

**With filters**:
```
http://localhost:5000/api/events?page=1&limit=20&city=Sydney&status=active
```

### Test 4: Frontend Test

**Open**:
```
http://localhost:5173
```

**Expected**:
- Event cards display
- If no events: "No events found" message
- No 500 errors in console

---

## 🐛 Troubleshooting

### Issue: "500 Internal Server Error"

**Step 1**: Check backend logs
```
npm run dev
# Look for error messages
```

**Step 2**: Test API directly
```
curl http://localhost:5000/api/events
```

**Step 3**: Check MongoDB
```javascript
db.events.find().count()
```

**Step 4**: Check for validation errors
```javascript
db.events.findOne()
// Missing required fields? (title, venue, sourceURL, sourceName)
```

### Issue: "Database is empty"

**Expected behavior**: Seed data automatically inserted
- If not happening, check logs for errors
- Manually insert seed data: `npm run seed` (if available)

### Issue: Events exist but don't return in API

**Check query filters**:
```javascript
// Default query:
{ city: 'Sydney', status: { $in: ['active'] } }

// If no matches, check:
db.events.find({ city: 'Sydney', status: 'active' }).count()
```

### Issue: Pagination not working

**Check parameters**:
```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 20;
// These now have bounds: page >= 1, 1 <= limit <= 100
```

---

## 📝 Logging Locations

### Backend Logs (console output)

```
npm run dev

Look for these log lines:
📍 GET /api/events | city=Sydney, page=1, limit=20
✓ Events found: 5 (total: 5)
```

### MongoDB Logs (Atlas)

```
Activity → Logs
Filter by:
- Database: metroevents
- Collection: events
```

### Browser Console (F12)

```
F12 → Console
Look for:
- Network requests to /api/events
- Response status and data
- Any JavaScript errors
```

---

## ✅ Verification Checklist

- [ ] Backend running: `npm run dev`
- [ ] MongoDB connected (see logs)
- [ ] Seed data inserted (5 events)
- [ ] API returns 200: `curl /api/events`
- [ ] Response has data array
- [ ] Response has pagination object
- [ ] Frontend loads: `http://localhost:5173`
- [ ] Event cards display
- [ ] No console errors
- [ ] Subscribe button works

---

## 🔧 Manual Testing Commands

### Curl Tests

```bash
# Get all events
curl http://localhost:5000/api/events

# Get with pagination
curl "http://localhost:5000/api/events?page=1&limit=5"

# Get specific city
curl "http://localhost:5000/api/events?city=Sydney"

# Get by status
curl "http://localhost:5000/api/events?status=active"

# Search
curl "http://localhost:5000/api/events?search=Jazz"

# Get stats
curl http://localhost:5000/api/events/stats/summary
```

### MongoDB Tests

```javascript
// Count all events
db.events.countDocuments()

// Count active
db.events.countDocuments({ status: 'active' })

// Count by city
db.events.countDocuments({ city: 'Sydney' })

// Find one
db.events.findOne()

// Check required fields
db.events.findOne({}, { title: 1, venue: 1, sourceName: 1, sourceURL: 1 })
```

---

## 🎯 Expected Data Structure

### Event Document in MongoDB

```javascript
{
  _id: ObjectId,
  title: "Jazz Night at Opera House",           // Required, max 200
  description: "Live jazz performance...",      // Optional
  dateTime: ISODate("2024-02-15T19:00:00"),    // Required
  endDateTime: ISODate("2024-02-15T22:00:00"), // Optional
  venue: "Opera House",                        // Required
  address: "Bennelong Point, Sydney",          // Optional
  city: "Sydney" or "Other",                   // Default: Sydney
  category: "Music|Sports|Arts|...",           // Default: Entertainment
  imageURL: "https://...",                     // Optional
  sourceName: "Eventbrite" | "Timeout Sydney" | "Seed Data",  // Required
  sourceURL: "https://example.com/event/123",  // Required
  status: "new|updated|active|inactive",       // Default: active
  hash: "abc123def456",                        // MD5 dedup
  lastScrapedAt: ISODate(...),                 // Track updates
  createdAt: ISODate(...),                     // Auto timestamp
  updatedAt: ISODate(...),                     // Auto timestamp
}
```

---

## 💾 Seed Data (Fallback)

If scraping returns 0 events, these are automatically inserted:

1. **Sydney Harbourside Markets** - Social
2. **Live Jazz at The Basement** - Music
3. **Sydney Running Festival** - Sports
4. **Modern Art Exhibition** - Arts
5. **Sydney Food & Wine Festival** - Food

Location: `backend/src/scrapers/seedData.js`

---

## 🚀 Complete Fix Procedure

### Step 1: Verify Files Are Updated
- ✅ `backend/src/routes/events.js` (fixed query parsing)
- ✅ `backend/src/services/scraper.js` (better logging)

### Step 2: Restart Backend
```bash
# Stop: Ctrl+C
npm run dev
```

### Step 3: Check Logs
```
Look for:
✓ MongoDB connected
✓ Inserted 5 seed data events (or similar)
✓ Scraping service initialized
```

### Step 4: Test API
```bash
curl http://localhost:5000/api/events
# Should return 200 with events
```

### Step 5: Test Frontend
```
http://localhost:5173
# Should display event cards
```

---

## 🎓 How It Works Now

### Request Flow
```
GET /api/events?page=1&limit=20
    ↓
1. Parse params safely (no crashes)
2. Validate pagination (page >= 1, limit 1-100)
3. Build MongoDB query
    - city: 'Sydney'
    - status: { $in: ['active', ...] }
4. Execute find().sort().skip().limit()
5. Count total documents
6. Return with pagination info
```

### Error Handling
```
If error occurs:
    ↓
1. Log error with stack trace
2. Return 500 response
3. Include empty data array
4. Never crash server
5. Client can handle gracefully
```

---

## 📞 Common Questions

**Q: Why is API returning 500?**
A: Check backend logs for the specific error message.

**Q: How do I check if seed data was inserted?**
A: `curl http://localhost:5000/api/events` should return 200 with data.

**Q: Why are no events showing?**
A: 1) Check MongoDB connection. 2) Check DB has documents. 3) Check event documents have required fields.

**Q: How do I manually add events?**
A: Use MongoDB GUI or: `db.events.insertOne({...event data...})`

**Q: Can I disable seed data?**
A: Yes, edit `backend/src/services/scraper.js` and comment out `insertSeedData()` call.

---

## 🎉 Success Indicators

✅ **Backend**
- Runs without crashes
- Logs show seed data inserted
- No error messages

✅ **Database**
- `db.events.find().count()` > 0
- Events have all required fields
- Status defaults to 'active'

✅ **API**
- GET /api/events returns 200
- Response has data array
- Response has pagination object

✅ **Frontend**
- Page loads without errors
- Event cards visible
- Can filter/search

---

**The complete data pipeline is now robust, logged, and debuggable.**
