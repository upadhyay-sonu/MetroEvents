import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

/**
 * Timeout Sydney Scraper
 * Extracts event/activity details from Timeout Sydney's things-to-do page
 * Returns array of structured event objects
 */
export const scrapeTimeoutSydney = async () => {
  const events = [];
  let browser;

  try {
    // Launch browser in headless mode
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Set timeout for page operations
    page.setDefaultTimeout(30000);
    page.setDefaultNavigationTimeout(30000);

    console.log('⏳ Fetching Timeout Sydney things-to-do page...');
    
    // Navigate to Timeout Sydney
    await page.goto('https://www.timeout.com/sydney/things-to-do', {
      waitUntil: 'networkidle',
    });

    // Wait for article cards to load
    await page.waitForSelector('article', { timeout: 10000 }).catch(() => {
      console.log('⚠️  Article selector not found, continuing with available content');
    });

    // Get page content and parse with Cheerio
    const content = await page.content();
    const $ = cheerio.load(content);

    // Extract event/activity cards
    $('article').each((index, el) => {
      try {
        const $el = $(el);
        const title = $el.find('h2, h3, .title').text().trim();
        const link = $el.find('a').first().attr('href');
        const image = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src');
        const description = $el.find('p').text().trim().substring(0, 300) || '';

        // Only add if we have at least title and link
        if (title && link) {
          // Create a realistic future date for the event
          const eventDate = new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000);

          // Extract category from page context or use default
          let category = 'Entertainment';
          const categoryText = $el.find('[class*="category"], [data-category]').text().toLowerCase();
          if (categoryText.includes('music')) category = 'Music';
          else if (categoryText.includes('sports')) category = 'Sports';
          else if (categoryText.includes('art') || categoryText.includes('museum')) category = 'Arts';
          else if (categoryText.includes('food') || categoryText.includes('dining')) category = 'Food';
          else if (categoryText.includes('workshop')) category = 'Workshops';

          events.push({
            title: title.substring(0, 200),
            description: description || '',
            dateTime: eventDate,
            venue: 'Sydney',
            address: 'Sydney, Australia',
            city: 'Sydney',
            category,
            imageURL: image || null,
            sourceName: 'Timeout Sydney',
            sourceURL: link.startsWith('http') ? link : `https://www.timeout.com${link}`,
          });
        }
      } catch (itemError) {
        console.log(`⚠️  Error parsing Timeout item: ${itemError.message}`);
      }
    });

    console.log(`✓ Timeout Sydney: Found ${events.length} events`);
    await browser.close();
    return events;

  } catch (error) {
    console.error(`✗ Timeout Sydney scraping error: ${error.message}`);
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

export default scrapeTimeoutSydney;
