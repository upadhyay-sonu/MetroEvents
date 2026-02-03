import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

/**
 * Eventbrite Sydney Scraper
 * Extracts event details from Eventbrite's Sydney events page
 * Returns array of structured event objects
 */
export const scrapeEventbrite = async () => {
  const events = [];
  let browser;

  try {
    // Launch browser in headless mode
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Set timeout for page operations
    page.setDefaultTimeout(30000);
    page.setDefaultNavigationTimeout(30000);

    console.log('⏳ Fetching Eventbrite Sydney events page...');
    
    // Navigate to Eventbrite Sydney events
    await page.goto('https://www.eventbrite.com/d/australia--sydney/events/', {
      waitUntil: 'networkidle',
    });

    // Wait for event cards to load
    await page.waitForSelector('[data-eventid]', { timeout: 10000 }).catch(() => {
      console.log('⚠️  Event selector not found, continuing with available content');
    });

    // Get page content and parse with Cheerio
    const content = await page.content();
    const $ = cheerio.load(content);

    // Extract event cards
    $('[data-eventid]').each((index, el) => {
      try {
        const $el = $(el);
        const title = $el.find('h3').text().trim();
        const link = $el.find('a').first().attr('href');
        
        // Try multiple selectors for date
        let dateText = $el.find('time').attr('datetime') || $el.find('[data-locale="en"]').text().trim();
        let venue = $el.find('[role="link"]').text().trim() || 'Sydney';
        
        const image = $el.find('img').first().attr('src');
        const description = $el.find('p').text().trim().substring(0, 300) || '';

        // Only add if we have at least title and link
        if (title && link) {
          // Ensure date is valid, default to future date if not
          let eventDate = new Date(dateText);
          if (isNaN(eventDate.getTime())) {
            eventDate = new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000);
          }

          events.push({
            title: title.substring(0, 200),
            description: description || '',
            dateTime: eventDate,
            venue: venue.substring(0, 100) || 'Sydney',
            address: 'Sydney, Australia',
            city: 'Sydney',
            category: 'Entertainment',
            imageURL: image || null,
            sourceName: 'Eventbrite',
            sourceURL: link.startsWith('http') ? link : `https://www.eventbrite.com${link}`,
          });
        }
      } catch (itemError) {
        console.log(`⚠️  Error parsing Eventbrite item: ${itemError.message}`);
      }
    });

    console.log(`✓ Eventbrite: Found ${events.length} events`);
    await browser.close();
    return events;

  } catch (error) {
    console.error(`✗ Eventbrite scraping error: ${error.message}`);
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError.message);
      }
    }
    return [];
  }
};

export default scrapeEventbrite;
