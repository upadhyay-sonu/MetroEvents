/**
 * Fallback seed data for Sydney events
 * Used when scraping returns no results to ensure UI is never empty
 * All dates are set to realistic future dates
 */

export const getSydneySeedEvents = () => {
  const now = new Date();
  
  return [
    {
      title: 'Sydney Harbourside Markets',
      description:
        'Vibrant outdoor markets featuring local artisans, handmade crafts, fresh produce, and international food vendors. Enjoy live music performances throughout the day.',
      dateTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      endDateTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      venue: 'Circular Quay',
      address: 'Circular Quay, Sydney NSW 2000',
      city: 'Sydney',
      category: 'Social',
      imageURL:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=300&fit=crop',
      sourceName: 'Seed Data',
      sourceURL: 'https://sydney.com/events',
      status: 'active',
    },
    {
      title: 'Live Jazz at The Basement',
      description:
        'Intimate underground venue showcasing world-class jazz artists. Experience legendary live performances in a historic Sydney institution.',
      dateTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      endDateTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      venue: 'The Basement',
      address: '29 Reiby Place, Sydney NSW 2000',
      city: 'Sydney',
      category: 'Music',
      imageURL:
        'https://images.unsplash.com/photo-1511379938547-c1f69b13d835?w=400&h=300&fit=crop',
      sourceName: 'Seed Data',
      sourceURL: 'https://thebasement.com.au',
      status: 'active',
    },
    {
      title: 'Sydney Running Festival',
      description:
        'Annual marathon and running event through iconic Sydney landmarks. Multiple race options: 10km fun run, half marathon, and full marathon.',
      dateTime: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
      endDateTime: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
      venue: 'Sydney Opera House',
      address: 'Sydney Opera House, Bennelong Point NSW 2250',
      city: 'Sydney',
      category: 'Sports',
      imageURL:
        'https://images.unsplash.com/photo-1452626212852-811d58933cae?w=400&h=300&fit=crop',
      sourceName: 'Seed Data',
      sourceURL: 'https://sydneyrunningfestival.com',
      status: 'active',
    },
    {
      title: 'Modern Art Exhibition: Digital Dreams',
      description:
        'Contemporary digital art exhibition exploring the intersection of technology and creativity. Interactive installations and immersive experiences.',
      dateTime: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), // 3 weeks from now
      endDateTime: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      venue: 'Art Gallery of NSW',
      address: 'Art Gallery Road, Sydney NSW 2000',
      city: 'Sydney',
      category: 'Arts',
      imageURL:
        'https://images.unsplash.com/photo-1561214115-6d2f1b0609fa?w=400&h=300&fit=crop',
      sourceName: 'Seed Data',
      sourceURL: 'https://www.artgallery.nsw.gov.au',
      status: 'active',
    },
    {
      title: 'Sydney Food & Wine Festival',
      description:
        'Premier culinary celebration featuring Michelin-starred chefs, wine tastings, cooking demonstrations, and gastronomic experiences across Sydney venues.',
      dateTime: new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000), // 4 weeks from now
      endDateTime: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
      venue: 'Various Sydney Venues',
      address: 'Sydney, NSW 2000',
      city: 'Sydney',
      category: 'Food',
      imageURL:
        'https://images.unsplash.com/photo-1555939594-58d7cb561404?w=400&h=300&fit=crop',
      sourceName: 'Seed Data',
      sourceURL: 'https://www.sydneyfoodandwinefestival.com',
      status: 'active',
    },
  ];
};

export default getSydneySeedEvents;
