import crypto from 'crypto';
import cron from 'node-cron';
import Event from '../models/Event.js';
import ScrapingLog from '../models/ScrapingLog.js';
import { scrapeEventbrite } from '../scrapers/eventbrite.scraper.js';
import { scrapeTimeoutSydney } from '../scrapers/timeout.scraper.js';
import getSydneySeedEvents from '../scrapers/seedData.js';

/**
 * Generate hash for event data to detect changes
 */
const generateEventHash = (eventData) => {
  const str = JSON.stringify({
    title: eventData.title,
    dateTime: eventData.dateTime,
    venue: eventData.venue,
    description: eventData.description,
  });
  return crypto.createHash('md5').update(str).digest('hex');
};

/**
 * Process scraped events - detect new, updated, inactive
 */
const processEvents = async (scrapedEvents, sourceName) => {
  const stats = {
    added: 0,
    updated: 0,
    removed: 0,
  };

  if (!scrapedEvents || scrapedEvents.length === 0) {
    console.log(`⚠️  No events received for ${sourceName}`);
    return stats;
  }

  // Add or update events
  for (const eventData of scrapedEvents) {
    try {
      const currentHash = generateEventHash(eventData);
      const existingEvent = await Event.findOne({
        sourceName: eventData.sourceName,
        sourceURL: eventData.sourceURL,
      });

      if (!existingEvent) {
        // New event
        await Event.create({
          ...eventData,
          hash: currentHash,
          status: 'new',
          lastScrapedAt: new Date(),
        });
        stats.added++;
      } else if (existingEvent.hash !== currentHash) {
        // Updated event
        existingEvent.previousHash = existingEvent.hash;
        existingEvent.hash = currentHash;
        existingEvent.status = 'updated';
        existingEvent.lastScrapedAt = new Date();
        await existingEvent.save();
        stats.updated++;
      } else {
        // No change - just update lastScrapedAt
        existingEvent.lastScrapedAt = new Date();
        existingEvent.status = 'active';
        await existingEvent.save();
      }
    } catch (error) {
      console.error(`Error processing event: ${error.message}`);
    }
  }

  // Mark events as inactive if not scraped recently (48 hours)
  const thresholdTime = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const inactiveEvents = await Event.updateMany(
    {
      sourceName,
      lastScrapedAt: { $lt: thresholdTime },
      status: { $ne: 'inactive' },
    },
    {
      status: 'inactive',
    }
  );

  stats.removed = inactiveEvents.modifiedCount;

  return stats;
};

/**
 * Insert fallback seed data when scraping yields no results
 */
const insertSeedData = async () => {
  try {
    const seedEvents = getSydneySeedEvents();

    // Check if any seed events already exist
    const existingCount = await Event.countDocuments({
      sourceName: 'Seed Data',
    });

    if (existingCount === 0) {
      for (const eventData of seedEvents) {
        const currentHash = generateEventHash(eventData);
        const exists = await Event.findOne({
          sourceName: eventData.sourceName,
          sourceURL: eventData.sourceURL,
        });

        if (!exists) {
          await Event.create({
            ...eventData,
            hash: currentHash,
            status: 'active',
            lastScrapedAt: new Date(),
          });
        }
      }

      console.log(`✓ Inserted ${seedEvents.length} seed data events`);
      return seedEvents.length;
    }

    return 0;
  } catch (error) {
    console.error(`Error inserting seed data: ${error.message}`);
    return 0;
  }
};

/**
 * Main scraping function - runs all scrapers and processes results
 */
export const runScraping = async () => {
  const sources = [
    { name: 'Eventbrite', fn: scrapeEventbrite },
    { name: 'Timeout Sydney', fn: scrapeTimeoutSydney },
  ];

  let totalScrapedEvents = 0;
  const allStats = {
    added: 0,
    updated: 0,
    removed: 0,
  };

  for (const source of sources) {
    const logEntry = new ScrapingLog({
      sourceName: source.name,
      startTime: new Date(),
    });

    try {
      console.log(`\n📍 Starting scrape: ${source.name}`);
      const events = await source.fn();
      
      // Verify we got events
      if (!Array.isArray(events)) {
        throw new Error(`Scraper returned non-array: ${typeof events}`);
      }
      
      console.log(`✓ Scraper returned ${events.length} events`);
      logEntry.eventsFound = events.length;
      totalScrapedEvents += events.length;

      // Process only if we have events
      if (events.length > 0) {
        const stats = await processEvents(events, source.name);
        logEntry.eventsAdded = stats.added;
        logEntry.eventsUpdated = stats.updated;
        logEntry.eventsRemoved = stats.removed;
        logEntry.status = 'success';

        allStats.added += stats.added;
        allStats.updated += stats.updated;
        allStats.removed += stats.removed;

        console.log(
          `✓ ${source.name}: +${stats.added}, ~${stats.updated}, -${stats.removed}`
        );
      } else {
        logEntry.eventsAdded = 0;
        logEntry.eventsUpdated = 0;
        logEntry.eventsRemoved = 0;
        logEntry.status = 'success';
        console.log(`⚠️  ${source.name}: 0 events found`);
      }
    } catch (error) {
      logEntry.status = 'failed';
      logEntry.errorMessage = error.message;
      console.error(`✗ ${source.name} failed: ${error.message}`);
    } finally {
      logEntry.endTime = new Date();
      logEntry.duration = logEntry.endTime - logEntry.startTime;
      await logEntry.save();
    }
  }

  // If all scrapers returned no events, insert seed data
  if (totalScrapedEvents === 0) {
    console.log(
      '\n⚠️  No events scraped from any source. Checking for seed data...'
    );
    const seedInserted = await insertSeedData();
    if (seedInserted > 0) {
      allStats.added += seedInserted;
      console.log(`✓ Fallback: Inserted ${seedInserted} seed events`);
    } else {
      console.log('✓ Fallback: Seed data already exists');
    }
  }

  // Final verification - count total events in DB
  try {
    const totalInDB = await Event.countDocuments({ status: { $ne: 'inactive' } });
    console.log(`\n📊 Database now contains ${totalInDB} active events`);
  } catch (err) {
    console.error('Error counting events:', err.message);
  }

  // Log final summary
  console.log(`📊 Scraping Summary: +${allStats.added}, ~${allStats.updated}, -${allStats.removed}`);

  return allStats;
};

/**
 * Start cron job for periodic scraping
 * Can be controlled via RUN_SCRAPER_ON_START environment variable
 */
export const startScrapingSchedule = async () => {
  const interval = process.env.SCRAPE_INTERVAL_HOURS || 6;
  const cronExpression = `0 */${interval} * * *`;
  const runOnStart = process.env.RUN_SCRAPER_ON_START === 'true';

  console.log(`\n⏰ Scraping Schedule: Every ${interval} hour(s)`);

  // Optionally run scraper on startup
  if (runOnStart) {
    console.log('🚀 Running scraper on startup...');
    await runScraping().catch((err) =>
      console.error('Startup scrape failed:', err)
    );
  } else {
    // Insert seed data on startup if db is empty
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      console.log('📦 Database is empty. Inserting seed data...');
      await insertSeedData();
    }
  }

  // Schedule periodic scraping
  cron.schedule(cronExpression, async () => {
    console.log(`\n[CRON] Scraping scheduled at ${new Date().toISOString()}`);
    await runScraping().catch((err) =>
      console.error('Scheduled scrape failed:', err)
    );
  });

  console.log('✓ Scraping service initialized');
};

export default {
  runScraping,
  startScrapingSchedule,
};
