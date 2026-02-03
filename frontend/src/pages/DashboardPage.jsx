import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { adminAPI } from '../lib/api';
import { BarChart3, RefreshCw, Trash2, Download, Eye } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [dashboard, setDashboard] = useState(null);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [isScraping, setIsScraping] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }

    fetchDashboard();
    fetchEvents();
  }, [isAuthenticated, user, filter, navigate]);

  const fetchDashboard = async () => {
    try {
      const { data } = await adminAPI.getDashboard();
      setDashboard(data.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Failed to load dashboard');
    }
  };

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getEvents({
        status: filter !== 'all' ? filter : undefined,
        limit: 50,
      });
      setEvents(data.data);
    } catch (err) {
      console.error('Failed to load events:', err);
      setError('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScrape = async () => {
    setIsScraping(true);
    try {
      await adminAPI.triggerScrape();
      setTimeout(() => {
        fetchDashboard();
        fetchEvents();
        setIsScraping(false);
      }, 2000);
    } catch (err) {
      console.error('Scrape failed:', err);
      setIsScraping(false);
    }
  };

  const handleImport = async (eventId) => {
    try {
      await adminAPI.importEvent(eventId, null);
      fetchEvents();
      fetchDashboard();
    } catch (err) {
      console.error('Import failed:', err);
    }
  };

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await adminAPI.deleteEvent(eventId);
        fetchEvents();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <main className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-slate-400">Manage scraped events and view analytics</p>
        </motion.div>

        {/* Stats */}
        {dashboard && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 10 }}
            className="grid md:grid-cols-5 gap-4 mb-12"
          >
            {[
              { label: 'Total Events', value: dashboard.stats.totalEvents, color: 'blue' },
              { label: 'New', value: dashboard.stats.newEvents, color: 'green' },
              { label: 'Updated', value: dashboard.stats.updatedEvents, color: 'yellow' },
              { label: 'Subscribers', value: dashboard.stats.totalSubscribers, color: 'purple' },
              { label: 'Imported', value: dashboard.stats.importedEvents, color: 'pink' },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="glass rounded-lg p-4 border border-slate-600"
              >
                <p className="text-sm text-slate-400 mb-2">{stat.label}</p>
                <p className={`text-3xl font-bold text-${stat.color}-400`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button
            onClick={handleScrape}
            disabled={isScraping}
            className="flex items-center justify-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            <RefreshCw size={18} className={isScraping ? 'animate-spin' : ''} />
            <span>{isScraping ? 'Scraping...' : 'Trigger Scrape'}</span>
          </button>

          <button
            onClick={fetchDashboard}
            className="flex items-center justify-center space-x-2 px-6 py-2 glass rounded-lg text-white hover:bg-slate-700 transition"
          >
            <BarChart3 size={18} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-8">
          {['all', 'new', 'updated', 'active', 'inactive'].map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setIsLoading(true);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === f
                  ? 'bg-blue-500 text-white'
                  : 'glass text-slate-300 hover:text-white'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Events Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 20 }}
          className="glass rounded-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">
                    Event
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">
                    Source
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-slate-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center">
                      <div className="inline-block w-8 h-8 border-2 border-slate-700 border-t-blue-400 rounded-full animate-spin" />
                    </td>
                  </tr>
                ) : events.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                      No events found
                    </td>
                  </tr>
                ) : (
                  events.map((event) => (
                    <tr key={event._id} className="border-b border-slate-700 hover:bg-slate-800/30">
                      <td className="px-6 py-4 text-sm text-white max-w-xs truncate">
                        {event.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {event.sourceName}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            event.status === 'new'
                              ? 'bg-green-500/20 text-green-300'
                              : event.status === 'updated'
                              ? 'bg-blue-500/20 text-blue-300'
                              : event.status === 'active'
                              ? 'bg-slate-700 text-slate-300'
                              : 'bg-red-500/20 text-red-300'
                          }`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2 flex justify-end">
                        {!event.importedAt && (
                          <button
                            onClick={() => handleImport(event._id)}
                            className="p-2 rounded-lg hover:bg-slate-700 transition text-blue-400 hover:text-blue-300"
                            title="Import event"
                          >
                            <Download size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="p-2 rounded-lg hover:bg-slate-700 transition text-red-400 hover:text-red-300"
                          title="Delete event"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
