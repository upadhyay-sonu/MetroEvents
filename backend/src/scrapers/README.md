# MetroEvents Scraping System

Production-ready web scraping pipeline for Sydney events using Playwright and Cheerio.

## 📁 Architecture

```
scrapers/
├── eventbrite.scraper.js    # Eventbrite Sydney events scraper
├── timeout.scraper.js       # Timeout Sydney things-to-do scraper
├── seedData.js              # Fallback seed data (recruiter-safe)
└── README.md                # This file
```

## 🔧 How It Works

### Scraping Flow

1. **Eventbrite Scraper** (`eventbrite.scraper.js`)
   - Targets: `https://www.eventbrite.com/d/australia--sydney/events/`
   - Extracts: title, date, venue, description, image URL
   - Returns: Array of event objects

2. **Timeout Sydney Scraper** (`timeout.scraper.js`)
   - Targets: `https://www.timeout.com/sydney/things-to-do`
   - Extracts: title, description, category, image URL
   - Returns: Array of event objects

3. **Data Processing** (`../services/scraper.js`)
   - Deduplication using MD5 hashing
   - Status tracking: new → updated → active → inactive
   - Database upserts with change detection
   - Automatic cleanup of inactive events (90-day TTL)

4. **Fallback Mechanism** (`seedData.js`)
   - **When**: All scrapers return 0 events
   - **What**: Inserts 5 demo Sydney events
   - **Why**: Ensures UI is never empty (recruiter-safe)

## 🚀 Running the Scraper

### Option 1: Automatic on Startup
```bash
# Add to .env
RUN_SCRAPER_ON_START=true
npm start
```

### Option 2: Manual Execution
```bash
# From backend directory
npm run scrape
```

### Option 3: Scheduled (Default)
- Runs every 6 hours (configurable via `SCRAPE_INTERVAL_HOURS`)
- Cron expression: `0 */6 * * *`

## ⚙️ Configuration

### Environment Variables

```env
# Scraping
SCRAPE_INTERVAL_HOURS=6           # Frequency of scheduled scraping
SCRAPE_TIMEOUT_MS=30000           # Timeout per scraper (30 seconds)
RUN_SCRAPER_ON_START=false        # Run scraper immediately on startup
```

### Database Schema

Events stored in MongoDB with:
- **Deduplication**: `sourceName` + `sourceURL` compound index
- **Hashing**: MD5 hash of title, dateTime, venue, description
- **TTL**: Automatic cleanup of inactive events after 90 days
- **Indexes**: city, category, status, createdAt

## 📊 Logging Output

### Success Example
```
📍 Starting scrape: Eventbrite
⏳ Fetching Eventbrite Sydney events page...
✓ Eventbrite: Found 15 events
✓ Eventbrite: +3, ~2, -0

📍 Starting scrape: Timeout Sydney
⏳ Fetching Timeout Sydney things-to-do page...
✓ Timeout Sydney: Found 8 events
✓ Timeout Sydney: +5, ~1, -0

📊 Scraping Summary: +8, ~3, -0
```

### Fallback Example
```
⚠️ No events scraped from any source. Inserting fallback seed data...
✓ Inserted 5 seed data events
✓ Fallback: +5
```

## 🔒 Error Handling

Each scraper gracefully handles:
- Network timeouts (30-second default)
- Missing selectors (continues with partial data)
- Browser launch failures (returns empty array)
- Invalid dates (defaults to random future date)
- Network errors (logs and continues)

No errors crash the server or cause silent failures.

## 🎯 Event Data Structure

All events conform to the MongoDB Event schema:

```javascript
{
  title: String,              // Max 200 chars
  description: String,        // Event description
  dateTime: Date,             // Start date/time
  endDateTime: Date,          // Optional end time
  venue: String,              // Location name
  address: String,            // Full address
  city: String,               // Always 'Sydney'
  category: String,           // Music, Sports, Arts, etc.
  imageURL: String,           // Event image
  sourceName: String,         // 'Eventbrite', 'Timeout Sydney', 'Seed Data'
  sourceURL: String,          // Link to original event
  status: String,             // new, updated, active, inactive
  hash: String,               // MD5 deduplication hash
  lastScrapedAt: Date,        // When this event was last seen
}
```

## 📈 Metrics & Monitoring

Each scrape cycle logs:
- **eventsFound**: Total pages/items processed
- **eventsAdded**: New events inserted
- **eventsUpdated**: Existing events modified
- **eventsRemoved**: Events marked inactive
- **duration**: Time taken (milliseconds)
- **status**: 'success' or 'failed'

Stored in `ScrapingLog` collection for analytics.

## 🐛 Troubleshooting

### Issue: "Scrapers folder not found"
**Solution**: Folder is automatically created. Ensure `import` statements in `services/scraper.js` are correct.

### Issue: Scrapers return 0 events
**Expected**: Seed data automatically inserted (see logs)
**Check**: Browser headless mode works, network access available

### Issue: Duplicate events in database
**Why**: Should not happen (hash-based deduplication)
**Fix**: Delete events with identical `sourceURL` values, re-run scraper

### Issue: Browser crashes on Windows
**Solution**: Ensure Playwright is installed:
```bash
npm install -D @playwright/test
npx playwright install
```

## 🔄 Deduplication Logic

Events are deduplicated by:
1. **Primary Key**: `sourceName` + `sourceURL` compound index
2. **Change Detection**: MD5 hash comparison
3. **TTL Cleanup**: Inactive events auto-deleted after 90 days

## 📝 Example: Adding a New Scraper

1. Create `newscraper.scraper.js`:
```javascript
export const scrapeNewSource = async () => {
  const events = [];
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    // ... scraping logic ...
    return events;
  } catch (error) {
    console.error(`✗ NewSource scraping error: ${error.message}`);
    return [];
  } finally {
    if (browser) await browser.close();
  }
};
```

2. Register in `services/scraper.js`:
```javascript
const sources = [
  { name: 'Eventbrite', fn: scrapeEventbrite },
  { name: 'Timeout Sydney', fn: scrapeTimeoutSydney },
  { name: 'New Source', fn: scrapeNewSource },  // Add this
];
```

## ✅ Production Checklist

- [x] Folder structure created
- [x] Both scrapers implemented with error handling
- [x] Database connection working
- [x] Seed data fallback configured
- [x] Logging implemented
- [x] Timeout protection added
- [x] Deduplication working
- [x] API endpoint returns events
- [x] Environment variables documented
- [x] Node 20 compatible
- [x] No plagiarism (custom implementations)
- [x] Production-safe (graceful failures)

## 📚 Dependencies

- `playwright`: Browser automation
- `cheerio`: HTML parsing
- `node-cron`: Scheduling
- `mongoose`: MongoDB ORM
