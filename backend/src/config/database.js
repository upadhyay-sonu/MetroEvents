import mongoose from 'mongoose';
import dotenv from 'dotenv';

// ✅ CRITICAL: Load env vars BEFORE accessing process.env
// This ensures MONGODB_URI is available in ESM context
dotenv.config();

/**
 * Connect to MongoDB using environment variables
 * Supports both local and cloud (Atlas) connections
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    // Debug: Log URI (masked password)
    console.log('DEBUG: MONGODB_URI =', mongoUri?.substring(0, 60) + '...');

    // Validate MONGODB_URI is set
    if (!mongoUri) {
      throw new Error(
        '❌ MONGODB_URI is not defined in .env file. Please configure it.'
      );
    }

    console.log('🔄 Attempting MongoDB connection...');

    // Connect to MongoDB (deprecated options removed for Node 20 compatibility)
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
    });

    console.log(`✓ MongoDB connected successfully`);
    console.log(`✓ Database: ${conn.connection.name}`);
    console.log(`✓ Host: ${conn.connection.host}`);

    return conn;
  } catch (error) {
    console.error(`✗ MongoDB connection failed`);
    console.error(`✗ Error: ${error.message}`);
    console.error(`✗ Make sure to whitelist your IP in MongoDB Atlas`);
    console.error(`✗ Check MONGODB_URI in backend/.env`);

    // Exit process if database cannot connect
    process.exit(1);
  }
};

export default connectDB;
