import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Event from '../src/models/Event.js';
import User from '../src/models/User.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const sampleEvents = [
  {
    title: 'Sydney Music Festival 2025',
    description:
      'A vibrant celebration of live music featuring local and international artists across multiple stages in Hyde Park.',
    dateTime: new Date('2025-03-22T10:00:00Z'),
    endDateTime: new Date('2025-03-24T23:00:00Z'),
    venue: 'Hyde Park',
    address: 'Hyde Park, Sydney NSW 2000',
    city: 'Sydney',
    category: 'Music',
    imageURL: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=300&fit=crop',
    sourceName: 'Eventbrite',
    sourceURL: 'https://www.eventbrite.com/e/sydney-music-festival-2025-tickets-',
    status: 'new',
  },
  {
    title: 'Tech Conference Sydney 2025',
    description:
      'Leading tech conference featuring keynotes from industry leaders, workshops, and networking opportunities.',
    dateTime: new Date('2025-03-15T09:00:00Z'),
    endDateTime: new Date('2025-03-15T17:00:00Z'),
    venue: 'ICC Sydney',
    address: '14 Darling Drive, Barangaroo NSW 2000',
    city: 'Sydney',
    category: 'Technology',
    imageURL: 'https://images.unsplash.com/photo-1540575467063-178f50002c4b?w=500&h=300&fit=crop',
    sourceName: 'Eventbrite',
    sourceURL: 'https://www.eventbrite.com/e/tech-conference-sydney-2025-',
    status: 'active',
  },
  {
    title: 'Sydney Art Exhibition',
    description:
      'Contemporary art exhibition showcasing works from emerging and established Australian artists.',
    dateTime: new Date('2025-04-01T10:00:00Z'),
    endDateTime: new Date('2025-05-31T18:00:00Z'),
    venue: 'Art Gallery of NSW',
    address: 'Art Gallery Road, The Domain NSW 2000',
    city: 'Sydney',
    category: 'Arts',
    imageURL: 'https://images.unsplash.com/photo-1578926078328-123f5474f1cb?w=500&h=300&fit=crop',
    sourceName: 'Timeout Sydney',
    sourceURL: 'https://www.timeout.com/sydney/art-exhibition-2025',
    status: 'new',
  },
  {
    title: 'Sydney Food & Wine Festival',
    description:
      'Celebrate Sydney culinary scene with tastings, cooking demonstrations, and gourmet experiences.',
    dateTime: new Date('2025-04-10T11:00:00Z'),
    endDateTime: new Date('2025-04-27T22:00:00Z'),
    venue: 'Various venues',
    address: 'Sydney, NSW',
    city: 'Sydney',
    category: 'Food',
    imageURL: 'https://images.unsplash.com/photo-1555939594-58d7cb561282?w=500&h=300&fit=crop',
    sourceName: 'Timeout Sydney',
    sourceURL: 'https://www.timeout.com/sydney/food-wine-festival',
    status: 'updated',
  },
  {
    title: 'Sports Day at Centennial Park',
    description: 'Community sports day featuring soccer, basketball, tennis, and athletic events.',
    dateTime: new Date('2025-03-20T07:00:00Z'),
    endDateTime: new Date('2025-03-20T17:00:00Z'),
    venue: 'Centennial Park',
    address: 'Centennial Avenue, Centennial Park NSW 2021',
    city: 'Sydney',
    category: 'Sports',
    imageURL: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&h=300&fit=crop',
    sourceName: 'Eventbrite',
    sourceURL: 'https://www.eventbrite.com/e/sports-day-centennial-park-',
    status: 'active',
  },
  {
    title: 'Web Development Workshop',
    description:
      'Hands-on workshop on modern web development with React, Node.js, and databases. Perfect for beginners and intermediate developers.',
    dateTime: new Date('2025-03-25T18:00:00Z'),
    endDateTime: new Date('2025-03-25T21:00:00Z'),
    venue: 'Tech Hub Sydney',
    address: '41 Foveaux Street, Surry Hills NSW 2010',
    city: 'Sydney',
    category: 'Workshops',
    imageURL: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
    sourceName: 'Eventbrite',
    sourceURL: 'https://www.eventbrite.com/e/web-dev-workshop-sydney-',
    status: 'active',
  },
];

const sampleAdminUser = {
  email: 'admin@metroevent.com',
  name: 'Admin User',
  googleId: 'admin-user-id',
  picture: 'https://i.pravatar.cc/150?img=1',
  role: 'admin',
  isActive: true,
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Event.deleteMany({});
    await User.deleteMany({});
    console.log('✓ Cleared existing data');

    // Seed events
    const createdEvents = await Event.insertMany(
      sampleEvents.map((event) => ({
        ...event,
        hash: require('crypto')
          .createHash('md5')
          .update(JSON.stringify({ title: event.title, dateTime: event.dateTime }))
          .digest('hex'),
      }))
    );
    console.log(`✓ Seeded ${createdEvents.length} events`);

    // Seed admin user
    const createdAdmin = await User.create(sampleAdminUser);
    console.log(`✓ Seeded admin user: ${createdAdmin.email}`);

    console.log('\n✓ Database seeding completed successfully!');
    console.log('\nSample Data:');
    console.log(`- ${createdEvents.length} events`);
    console.log(`- 1 admin user (${sampleAdminUser.email})`);
    console.log('\nYou can now log in with Google OAuth to test the application.');

    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
