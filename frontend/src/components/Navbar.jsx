import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import GoogleAuthButton from './GoogleAuthButton';
import { LogOut, LayoutDashboard, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">ME</span>
          </div>
          <span className="hidden sm:block gradient-text font-bold text-lg">Metro Events</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-slate-300 hover:text-white transition">
            Events
          </Link>

          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="flex items-center space-x-2 text-slate-300 hover:text-white transition"
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
          )}
        </div>

        {/* Auth Section */}
        <div className="hidden md:flex items-center space-x-4">
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {user?.picture && (
                  <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                )}
                <span className="text-sm text-slate-300">{user?.name?.split(' ')[0]}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-slate-700 transition text-slate-300 hover:text-white"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <GoogleAuthButton />
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-slate-700 transition"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? (
            <X size={24} className="text-white" />
          ) : (
            <Menu size={24} className="text-white" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden glass border-t border-slate-700 p-4"
        >
          <div className="space-y-4">
            <Link
              to="/"
              className="block text-slate-300 hover:text-white transition"
              onClick={() => setMobileOpen(false)}
            >
              Events
            </Link>

            {isAuthenticated && (
              <Link
                to="/dashboard"
                className="block text-slate-300 hover:text-white transition"
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </Link>
            )}

            <div className="pt-4 border-t border-slate-700">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              ) : (
                <GoogleAuthButton />
              )}
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
