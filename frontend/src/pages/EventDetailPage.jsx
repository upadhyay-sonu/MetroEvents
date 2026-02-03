import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, MapPin, ExternalLink } from 'lucide-react';
import { eventsAPI } from '../lib/api';
import SubscribeModal from '../components/SubscribeModal';
import { formatDate } from '../utils/date';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await eventsAPI.getEvent(id);
      setEvent(data.data);
    } catch (err) {
      setError('Failed to load event');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen pt-8 pb-16">
        <div className="max-w-3xl mx-auto px-4">
          <div className="glass rounded-xl h-96 animate-pulse" />
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen pt-8 pb-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-red-400 text-lg">{error || 'Event not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Back to Events
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-8 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 mb-8"
        >
          <ArrowLeft size={20} />
          <span>Back to Events</span>
        </motion.button>

        {/* Event Detail Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl overflow-hidden"
        >
          {/* Image */}
          <div className="relative h-96 bg-gradient-to-br from-slate-700 to-slate-800 overflow-hidden">
            {event.imageURL ? (
              <img
                src={event.imageURL}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl opacity-20">
                📅
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Status & Title */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                {event.status === 'new' && (
                  <span className="px-3 py-1 bg-green-500 text-white text-xs rounded-full font-medium">
                    New Event
                  </span>
                )}
                {event.status === 'updated' && (
                  <span className="px-3 py-1 bg-blue-500 text-white text-xs rounded-full font-medium">
                    Recently Updated
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-bold text-white">{event.title}</h1>
            </div>

            {/* Key Details */}
            <div className="grid md:grid-cols-2 gap-6 py-6 border-y border-slate-700">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-2">Date & Time</h3>
                <div className="flex items-start space-x-3">
                  <Calendar className="text-blue-400 flex-shrink-0 mt-1" size={20} />
                  <span className="text-lg text-white">{formatDate(event.dateTime)}</span>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-2">Location</h3>
                <div className="flex items-start space-x-3">
                  <MapPin className="text-purple-400 flex-shrink-0 mt-1" size={20} />
                  <div className="text-white">
                    <div className="font-semibold">{event.venue}</div>
                    <div className="text-sm text-slate-400">{event.address}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {event.description && (
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3">About</h3>
                <p className="text-slate-300 leading-relaxed">{event.description}</p>
              </div>
            )}

            {/* Category & Source */}
            <div className="grid md:grid-cols-2 gap-6 py-6 border-t border-slate-700">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-2">Category</h3>
                <span className="inline-block px-3 py-1 bg-slate-800 text-blue-300 rounded-lg">
                  {event.category}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-2">Source</h3>
                <a
                  href={event.sourceURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition"
                >
                  <span>{event.sourceName}</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => setShowModal(true)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/30 transition"
              >
                Get Tickets & Updates
              </button>
              <a
                href={event.sourceURL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-6 py-3 border border-slate-600 text-white font-semibold rounded-lg hover:bg-slate-800 transition flex items-center justify-center space-x-2"
              >
                <span>Visit Original</span>
                <ExternalLink size={18} />
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subscribe Modal */}
      {showModal && (
        <SubscribeModal event={event} onClose={() => setShowModal(false)} />
      )}
    </main>
  );
}
