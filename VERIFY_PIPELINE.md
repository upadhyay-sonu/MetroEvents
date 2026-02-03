# ✅ Pipeline Verification - 5-Minute Test

Quick checklist to verify the complete data pipeline is working.

---

## 🚀 Step 1: Start Backend (1 min)

```bash
npm run dev
```

**Wait for**:
```
✓ MongoDB connected successfully
✓ Inserted 5 seed data events
✓ Scraping service initialized
✓ Server running on port 5000
```

**If you see these, proceed to Step 2**

---

## 🗄️ Step 2: Verify Database (1 min)

### Option A: MongoDB Atlas

1. Open: https://cloud.mongodb.com
2. Go to: Your project → Collections
3. Select: `metroevents` database → `events` collection
4. Should see: 5+ documents

### Option B: MongoDB CLI

```javascript
db.events.find().count()
// Expected output: 5 or more
```

**If count > 0, proceed to Step 3**

---

## 🌐 Step 3: Test API (1 min)

### Test in Browser

Open this URL:
```
http://localhost:5000/api/events
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "title": "Sydney Harbourside Markets",
      "venue": "Circular Quay",
      "city": "Sydney",
      ...
    },
    ...
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "pages": 1
  }
}
```

**If you see this, proceed to Step 4**

### Test with Filters

```
http://localhost:5000/api/events?page=1&limit=5&city=Sydney
```

Should still return events (not 500 error)

---

## 💻 Step 4: Test Frontend (2 min)

### Start Frontend

In another terminal:
```bash
cd frontend
npm run dev
```

Wait for:
```
➜  Local:   http://localhost:5173/
```

### Open Frontend

Open in browser:
```
http://localhost:5173
```

### Verify

- [ ] Page loads (no white screen)
- [ ] Header visible
- [ ] Event cards visible (5+ cards)
- [ ] Each card has:
  - [ ] Event title
  - [ ] Date/time
  - [ ] Venue
  - [ ] Image (or placeholder)
  - [ ] Subscribe button

### Check Console

Press F12 → Console

Should see:
- ✓ No red errors
- ✓ Network requests successful (status 200)

**If frontend shows events, pipeline is working!**

---

## 📊 What Each Step Tests

| Step | Tests | Success = |
|------|-------|-----------|
| 1 | Backend startup | Logs show seed data |
| 2 | Database | Count > 0 |
| 3 | API | Returns 200 with data |
| 4 | Frontend | Event cards display |

---

## 🎯 Full Pipeline Check

If all 4 steps pass:

```
✅ Data scraped (or fallback seed data inserted)
✅ MongoDB storing events correctly
✅ API returning events without errors
✅ Frontend displaying event cards
✅ Complete pipeline working!
```

---

## ⚠️ If Something Fails

### Backend won't start
```bash
# Check MongoDB connection
# Check for syntax errors
npm run dev
# Look at error messages
```

### Database shows 0 events
```javascript
// Force seed data insertion:
// Edit backend/src/services/scraper.js
// Uncomment: await insertSeedData()
```

### API returns 500
```bash
# Test in browser:
curl http://localhost:5000/api/events

# Check backend logs for specific error
```

### Frontend shows no events
```
# Check browser console (F12)
# Verify API URL is correct
# Check network tab for requests
```

See [`API_DEBUGGING_GUIDE.md`](API_DEBUGGING_GUIDE.md) for detailed troubleshooting

---

## 🔄 Re-verify After Changes

After fixing any issues:

1. **Restart backend**: Stop (Ctrl+C) and run `npm run dev`
2. **Check logs**: Look for successful initialization
3. **Test API**: `curl http://localhost:5000/api/events`
4. **Refresh frontend**: Ctrl+Shift+R in browser
5. **Verify**: Should see event cards

---

## 💾 Sample Event Structure

Each event should have:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Sydney Harbourside Markets",
  "description": "Vibrant outdoor markets...",
  "dateTime": "2024-02-15T10:00:00Z",
  "venue": "Circular Quay",
  "city": "Sydney",
  "category": "Social",
  "imageURL": "https://...",
  "sourceName": "Seed Data",
  "sourceURL": "https://...",
  "status": "active",
  "createdAt": "2024-02-03T...",
  "updatedAt": "2024-02-03T..."
}
```

---

## ✅ Success Checklist

- [ ] Backend starts without errors
- [ ] MongoDB has 5+ events
- [ ] API returns 200 with data
- [ ] Frontend loads
- [ ] Event cards visible
- [ ] No errors in browser console
- [ ] Subscribe button clickable
- [ ] Pagination works

---

## 🎉 Pipeline Status

```
Data Collection    ✅ Scraper or seed data
    ↓
Data Storage       ✅ MongoDB
    ↓
API Query          ✅ Returns 200, no 500 errors
    ↓
Frontend Display   ✅ Event cards render
    ↓
User Interaction   ✅ Subscribe, filter, search
    ↓
COMPLETE PIPELINE WORKING!
```

---

**If all checks pass, your data pipeline is production-ready!**
