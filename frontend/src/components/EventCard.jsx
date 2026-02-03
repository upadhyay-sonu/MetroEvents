import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ExternalLink } from 'lucide-react';
import { formatDate } from '../utils/date';

export default function EventCard({ event, onShowModal = null }) {
  const [isHovered, setIsHovered] = useState(false);

  const handleGetTickets = () => {
    if (onShowModal) {
      onShowModal(event);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="glass rounded-xl overflow-hidden hover:border-blue-400 transition-all duration-300">
        {/* Image */}
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-700 to-slate-800">
          {event.imageURL ? (
            <motion.img
              src={event.imageURL}
              alt={event.title}
              className="w-full h-full object-cover"
              animate={{ scale: isHovered ? 1.05 : 1 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              <div className="text-4xl opacity-20">📅</div>
            </div>
          )}

          {/* Status Badge */}
          <div className="absolute top-3 right-3">
            {event.status === 'new' && (
              <span className="px-3 py-1 bg-green-500 text-white text-xs rounded-full font-medium">
                New
              </span>
            )}
            {event.status === 'updated' && (
              <span className="px-3 py-1 bg-blue-500 text-white text-xs rounded-full font-medium">
                Updated
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Title */}
          <h3 className="font-bold text-lg text-white line-clamp-2 group-hover:text-blue-300 transition">
            {event.title}
          </h3>

          {/* Date & Venue */}
          <div className="space-y-2 text-sm text-slate-300">
            <div className="flex items-start space-x-2">
              <Calendar size={16} className="flex-shrink-0 mt-0.5 text-blue-400" />
              <span>{formatDate(event.dateTime)}</span>
            </div>
            <div className="flex items-start space-x-2">
              <MapPin size={16} className="flex-shrink-0 mt-0.5 text-purple-400" />
              <span className="line-clamp-1">{event.venue}</span>
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <p className="text-sm text-slate-400 line-clamp-2">{event.description}</p>
          )}

          {/* Source */}
          <div className="flex items-center space-x-2 text-xs text-slate-500 pt-2 border-t border-slate-700">
            <span>Via {event.sourceName}</span>
          </div>

          {/* CTA Buttons */}
          <div className="flex space-x-2 pt-2">
            <button
              onClick={handleGetTickets}
              className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-blue-500/30 transition"
            >
              Get Tickets
            </button>
            <Link
              to={`/events/${event._id}`}
              className="flex-1 px-3 py-2 border border-slate-600 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition flex items-center justify-center space-x-1"
            >
              <span>Details</span>
              <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
