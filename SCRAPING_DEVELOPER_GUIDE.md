# 🛠️ Scraping System - Developer Guide

For developers extending or maintaining the scraping pipeline.

---

## 📐 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   Express Server                            │
│  - Initializes: startScrapingSchedule() on startup          │
│  - Routes: GET /api/events (returns data)                   │
└────────────────────┬────────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
    ┌─────────────┐         ┌──────────────┐
    │ Cron Job    │         │ Manual Run   │
    │ (6 hourly)  │         │ npm run      │
    │             │         │ scrape       │
    └─────────────┘         └──────────────┘
         │                       │
         └───────────┬───────────┘
                     ▼
    ┌─────────────────────────────────┐
    │   runScraping()                 │
    │   - Orchestrates all scrapers   │
    │   - Processes results           │
    │   - Falls back to seed data     │
    └─────────────────────────────────┘
         │                        │
    ┌────┴────┐            ┌─────┴──────┐
    ▼         ▼            ▼            ▼
 Eventbrite Timeout    Hash Check   Validate
 Scraper    Scraper    Deduplicate  Data
    │         │            │         │
    └────┬────┘            │         │
         │                 │         │
         └────────┬────────┴─────────┘
                  ▼
          ┌──────────────────┐
          │  MongoDB Insert  │
          │  - New: +1       │
          │  - Updated: ~1   │
          │  - Inactive: -1  │
          └──────────────────┘
                  │
                  ▼
          Events displayed
          in frontend ✅
```

---

## 📂 File Structure

### Core Scrapers

#### `backend/src/scrapers/eventbrite.scraper.js`
```javascript
export const scrapeEventbrite = async () => {
  // Returns: Array of event objects
  // Targets: https://www.eventbrite.com/d/australia--sydney/events/
  // Extracts: title, date, venue, description, image
}
```

**Key Features**:
- Launches Playwright browser
- Waits for `[data-eventid]` selector
- Parses with Cheerio
- Returns array of 0-N events
- Handles timeouts gracefully

#### `backend/src/scrapers/timeout.scraper.js`
```javascript
export const scrapeTimeoutSydney = async () => {
  // Returns: Array of event objects
  // Targets: https://www.timeout.com/sydney/things-to-do
  // Extracts: title, description, category, image
}
```

**Key Features**:
- Finds articles on page
- Infers category from content
- Generates future dates
- Handles missing data

#### `backend/src/scrapers/seedData.js`
```javascript
export const getSydneySeedEvents = () => {
  // Returns: Array of 5 demo events
  // Used: When scrapers return 0 events
  // Purpose: Ensure UI never empty
}
```

**Events Included**:
- Harbourside Markets (Social)
- Jazz at The Basement (Music)
- Running Festival (Sports)
- Art Exhibition (Arts)
- Food & Wine Festival (Food)

### Service Layer

#### `backend/src/services/scraper.js`

**Main Functions**:

```javascript
// 1. Orchestrator
export const runScraping = async () => {
  // - Calls all scrapers
  // - Processes results
  // - Falls back to seed data
  // Returns: { added, updated, removed }
}

// 2. Scheduler
export const startScrapingSchedule = async () => {
  // - Runs on startup (if RUN_SCRAPER_ON_START=true)
  // - Schedules cron job (every N hours)
  // - Inserts seed data if DB empty
}

// Internal functions:
const processEvents = async (scrapedEvents, sourceName)
const insertSeedData = async ()
const generateEventHash = (eventData)
```

### API Routes

#### `backend/src/routes/events.js`

```javascript
GET /api/events
  Query params:
    - city: 'Sydney' (default)
    - category: 'Music' | 'Sports' | 'Arts' | etc.
    - status: 'active' (default)
    - startDate, endDate: Date range
    - search: Full-text search
    - page, limit: Pagination
  Returns: {
    success: true,
    data: [...events],
    pagination: { page, limit, total, pages }
  }

GET /api/events/:id
  Returns: Single event object

GET /api/events/stats/summary
  Returns: { total, new, updated, categories }
```

---

## 🔧 How to Add a New Scraper

### Step 1: Create Scraper File

Create `backend/src/scrapers/newsource.scraper.js`:

```javascript
import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

export const scrapeNewSource = async () => {
  const events = [];
  let browser;

  try {
    console.log('⏳ Fetching NewSource page...');
    
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    page.setDefaultTimeout(30000);

    await page.goto('https://newsource.com/sydney/events', {
      waitUntil: 'networkidle',
    });

    // Wait for event cards
    await page.waitForSelector('[event-selector]', { timeout: 10000 })
      .catch(() => console.log('⚠️ Selector not found'));

    const content = await page.content();
    const $ = cheerio.load(content);

    // Extract events
    $('[event-selector]').each((index, el) => {
      try {
        const $el = $(el);
        const title = $el.find('.title').text().trim();
        const link = $el.find('a').attr('href');
        const image = $el.find('img').attr('src');
        const description = $el.find('.desc').text().trim();

        if (title && link) {
          events.push({
            title: title.substring(0, 200),
            description: description || '',
            dateTime: new Date(),
            venue: 'Sydney',
            address: 'Sydney, Australia',
            city: 'Sydney',
            category: 'Entertainment',
            imageURL: image || null,
            sourceName: 'New Source',
            sourceURL: link,
          });
        }
      } catch (itemError) {
        console.log(`⚠️ Error parsing item: ${itemError.message}`);
      }
    });

    console.log(`✓ NewSource: Found ${events.length} events`);
    await browser.close();
    return events;

  } catch (error) {
    console.error(`✗ NewSource error: ${error.message}`);
    if (browser) await browser.close();
    return [];
  }
};

export default scrapeNewSource;
```

### Step 2: Register in Scraper Service

Edit `backend/src/services/scraper.js`:

```javascript
import { scrapeNewSource } from '../scrapers/newsource.scraper.js';

export const runScraping = async () => {
  const sources = [
    { name: 'Eventbrite', fn: scrapeEventbrite },
    { name: 'Timeout Sydney', fn: scrapeTimeoutSydney },
    { name: 'New Source', fn: scrapeNewSource },  // Add this line
  ];
  
  // Rest of function...
};
```

### Step 3: Test

```bash
npm run scrape
# Should log: "✓ NewSource: Found X events"
```

---

## 🔄 Data Models

### Event Schema (MongoDB)

```javascript
{
  _id: ObjectId,
  title: String,           // Max 200 chars
  description: String,     // Event details
  dateTime: Date,          // Start time
  endDateTime: Date,       // Optional
  venue: String,           // Location name
  address: String,         // Full address
  city: String,            // Always 'Sydney'
  category: String,        // Music, Sports, Arts, etc.
  imageURL: String,        // Event poster/photo
  sourceName: String,      // 'Eventbrite', 'Timeout', 'Seed Data'
  sourceURL: String,       // Link to original event
  status: String,          // new, updated, active, inactive
  hash: String,            // MD5 for deduplication
  previousHash: String,    // Previous hash
  lastScrapedAt: Date,     // Last time seen
  importedAt: Date,        // Manual import date
  importedBy: ObjectId,    // User who imported
  notes: String,           // Admin notes
  createdAt: Date,         // Auto-set
  updatedAt: Date,         // Auto-set
}
```

### ScrapingLog Schema

```javascript
{
  _id: ObjectId,
  sourceName: String,      // 'Eventbrite', etc.
  startTime: Date,
  endTime: Date,
  duration: Number,        // Milliseconds
  eventsFound: Number,     // Items processed
  eventsAdded: Number,
  eventsUpdated: Number,
  eventsRemoved: Number,
  status: String,          // 'success' or 'failed'
  errorMessage: String,    // If failed
  createdAt: Date,         // Auto-set
}
```

---

## 🧪 Testing Scrapers

### Test a Single Scraper

```bash
cd backend
node -e "
import { scrapeEventbrite } from './src/scrapers/eventbrite.scraper.js';
const events = await scrapeEventbrite();
console.log('Found events:', events.length);
console.log('Sample:', JSON.stringify(events[0], null, 2));
"
```

### Test Hash Deduplication

```javascript
import crypto from 'crypto';

const generateHash = (event) => {
  const str = JSON.stringify({
    title: event.title,
    dateTime: event.dateTime,
    venue: event.venue,
    description: event.description,
  });
  return crypto.createHash('md5').update(str).digest('hex');
};

const event1 = { title: 'Concert', dateTime: new Date('2024-01-15'), venue: 'Opera House', description: 'Live show' };
const event2 = { ...event1 };

console.log(generateHash(event1) === generateHash(event2)); // true (same event)
```

### Test with Seed Data Only

```bash
# Force seed data by returning 0 events
# Mock scrapers to return []
# Verify seed data is inserted
```

---

## 🐛 Debugging Tips

### Enable Verbose Logging

Edit `backend/src/services/scraper.js`:

```javascript
console.log(`DEBUG: Found ${events.length} events`);
console.log('DEBUG: Event sample:', JSON.stringify(events[0], null, 2));
```

### Check Browser Performance

```javascript
// In scraper before closing browser:
const metrics = await page.metrics();
console.log('Memory used:', metrics.JSHeapUsedSize);
console.log('Time to interactive:', metrics.DOMInteractive);
```

### Monitor Database Indexes

```javascript
// MongoDB shell
db.events.getIndexes()
db.events.aggregate([{ $group: { _id: '$sourceName', count: { $sum: 1 } } }])
```

### Inspect Scraped HTML

```javascript
// In scraper before parsing:
const fs = require('fs');
fs.writeFileSync('debug.html', content);
// Review debug.html manually
```

---

## ⚠️ Common Pitfalls

### 1. Forgetting `.js` in Import

❌ **Wrong**:
```javascript
import { scrapeEventbrite } from '../scrapers/eventbrite.scraper';
```

✅ **Correct**:
```javascript
import { scrapeEventbrite } from '../scrapers/eventbrite.scraper.js';
```

### 2. Not Closing Browser

❌ **Wrong**:
```javascript
const browser = await chromium.launch();
const page = await browser.newPage();
// Forgot to close browser!
return events;
```

✅ **Correct**:
```javascript
try {
  // ... scraping ...
} finally {
  if (browser) await browser.close();
}
```

### 3. Not Handling Empty Selectors

❌ **Wrong**:
```javascript
await page.waitForSelector('[data-eventid]', { timeout: 10000 });
// Crashes if selector not found
```

✅ **Correct**:
```javascript
await page.waitForSelector('[data-eventid]', { timeout: 10000 })
  .catch(() => console.log('⚠️ Selector not found, continuing...'));
```

### 4. Missing Hash Generation

❌ **Wrong**:
```javascript
// Allows duplicates!
const exists = await Event.findOne({ title });
```

✅ **Correct**:
```javascript
const hash = generateEventHash(eventData);
const exists = await Event.findOne({ hash });
```

---

## 📊 Performance Considerations

### Optimization Strategies

1. **Parallel Scraping**
   ```javascript
   const results = await Promise.allSettled([
     scrapeEventbrite(),
     scrapeTimeoutSydney(),
   ]);
   ```

2. **Batch Database Inserts**
   ```javascript
   await Event.insertMany(events, { ordered: false });
   ```

3. **Index Optimization**
   - Compound index: `{ sourceName: 1, sourceURL: 1 }`
   - Status index: `{ status: 1, dateTime: 1 }`

4. **Caching**
   - Cache selector queries
   - Reuse browser instance

### Scalability

- Playwright launch: ~2-3 seconds per scraper
- Average scrape time: 5-10 seconds total
- Database upsert: ~50ms per event
- Total run: ~15 seconds per cycle

---

## 🔐 Security Considerations

### Avoid

- ❌ Executing user input in scrapers
- ❌ Storing credentials in code
- ❌ Writing scraped data without validation
- ❌ Exposing scraper endpoints to public API

### Best Practices

- ✅ Sanitize all HTML input with Cheerio
- ✅ Use environment variables for URLs
- ✅ Validate event data schema
- ✅ Rate limit API endpoints
- ✅ Log all scraping activity

---

## 📚 References

- **Playwright Docs**: https://playwright.dev/docs/intro
- **Cheerio Docs**: https://cheerio.js.org
- **Node-Cron Docs**: https://github.com/node-cron/node-cron
- **MongoDB Indexes**: https://docs.mongodb.com/manual/indexes/

---

## 🎓 Key Concepts

### Deduplication
Events identified by `sourceName` + `sourceURL`.
Changes detected via MD5 hash of key fields.

### Status Transitions
```
new → active (unchanged 2+ runs)
↓
updated (hash changed)
↓
active (unchanged after update)
↓
inactive (not seen for 48 hours)
↓
(auto-delete after 90 days)
```

### Fallback Mechanism
If all scrapers return 0 events total:
1. Check seed data count in database
2. If 0, insert 5 demo events
3. These show in API until real events scraped

---

## 📞 Support

For issues:
1. Check `backend/src/scrapers/README.md` for details
2. Review logs in MongoDB `scrapinglogs` collection
3. Test with `npm run scrape` first
4. Check network connectivity to target websites
5. Verify Playwright is properly installed

---

## 🎉 You're All Set!

The scraping system is fully documented and ready for extension.

**Happy scraping!**
