/**
 * Manual Scraper Runner
 * Usage: npm run scrape
 *
 * Runs the complete scraping pipeline and exits
 */

import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import mongoose from 'mongoose';
import { runScraping } from '../src/services/scraper.js';

async function main() {
  try {
    console.log('🚀 Starting manual scraper...\n');

    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI not set in .env');
      process.exit(1);
    }

    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✓ MongoDB connected\n');

    // Run scraper
    const stats = await runScraping();

    // Disconnect and exit
    await mongoose.disconnect();
    console.log('\n✓ Scraper completed successfully');
    console.log(`📊 Summary: +${stats.added}, ~${stats.updated}, -${stats.removed}`);
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Scraper error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

main();
