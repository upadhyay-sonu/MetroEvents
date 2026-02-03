import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { eventsAPI } from '../lib/api';
import EventCard from '../components/EventCard';
import SubscribeModal from '../components/SubscribeModal';
import { Search, Filter } from 'lucide-react';

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20 });

  const categories = [
    'All',
    'Music',
    'Sports',
    'Arts',
    'Technology',
    'Business',
    'Workshops',
    'Social',
    'Food',
    'Entertainment',
  ];

  useEffect(() => {
    fetchEvents();
  }, [searchTerm, category, pagination.page]);

  const fetchEvents = async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await eventsAPI.getEvents({
        search: searchTerm || undefined,
        category: category && category !== 'All' ? category : undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      setEvents(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError('Failed to load events');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowModal = (event) => {
    setSelectedEvent(event);
  };

  const handleCloseModal = () => {
    setSelectedEvent(null);
  };

  return (
    <main className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Discover Sydney <span className="gradient-text">Events</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Find the hottest events happening around Sydney. From music festivals to tech conferences,
            we've got everything you need to stay in the loop.
          </p>
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 10 }}
          className="space-y-4 mb-8"
        >
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search events by name, venue..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPagination({ ...pagination, page: 1 });
              }}
              className="w-full pl-12 pr-4 py-3 glass rounded-lg text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none transition"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Filter size={20} className="text-slate-400 my-auto" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setPagination({ ...pagination, page: 1 });
                }}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  category === cat
                    ? 'bg-blue-500 text-white'
                    : 'glass text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Events Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-red-400 text-lg">{error}</p>
          </motion.div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-slate-400 text-lg">No events found. Try adjusting your filters.</p>
          </motion.div>
        ) : (
          <>
            <motion.div
              layout
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {events.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onShowModal={handleShowModal}
                />
              ))}
            </motion.div>

            {/* Pagination */}
            <div className="flex justify-center items-center space-x-4 mt-12">
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                className="px-4 py-2 glass rounded-lg text-white disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-slate-400">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page >= pagination.pages}
                className="px-4 py-2 glass rounded-lg text-white disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>

      {/* Subscribe Modal */}
      {selectedEvent && (
        <SubscribeModal event={selectedEvent} onClose={handleCloseModal} />
      )}
    </main>
  );
}
