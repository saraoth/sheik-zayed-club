import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Trophy, Menu, X, LogOut, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { useFirebase } from '@/src/context/FirebaseContext';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Activities', path: '/activities' },
  { name: 'Coaches', path: '/coaches' },
  { name: 'News', path: '/news' },
  { name: 'Booking', path: '/booking' },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();
  const { user, profile, club, signIn, signOut } = useFirebase();

  const isAdmin = profile?.role === 'admin';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative h-12 w-12 overflow-hidden rounded-lg shadow-sm group-hover:scale-105 transition-transform">
              <img 
                src={club?.logo_url || "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=100&h=100&auto=format&fit=crop"} 
                alt={`${club?.name || 'Sports Club'} Logo`} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-primary leading-tight uppercase">
                {club?.name || 'Sports Club'}
              </span>
              {!club && (
                <span className="text-[10px] font-bold text-secondary uppercase tracking-widest leading-none">
                  نادي رياضي
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "text-sm font-bold transition-all hover:text-secondary",
                  location.pathname === link.path ? "text-primary border-b-2 border-secondary pb-1" : "text-slate-600"
                )}
              >
                {link.name}
              </Link>
            ))}
            
            {isAdmin && (
              <Link
                to="/admin"
                className={cn(
                  "text-sm font-bold transition-all hover:text-secondary",
                  location.pathname === '/admin' ? "text-primary border-b-2 border-secondary pb-1" : "text-slate-600"
                )}
              >
                Admin
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-100">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-slate-200 shadow-sm" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-primary flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-sm font-bold text-slate-900 hidden lg:block">{user.displayName?.split(' ')[0]}</span>
                </div>
                <button
                  onClick={signOut}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  aria-label="Log out"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={signIn}
                className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-full hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/20 transition-all"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            {user && (
              <img src={user.photoURL || ''} alt={user.displayName || 'User profile'} className="w-8 h-8 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
            )}
            <button
              className="p-2 text-slate-600 hover:text-secondary transition-colors"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "block px-3 py-4 text-base font-bold rounded-lg transition-colors",
                    location.pathname === link.path
                      ? "bg-blue-50 text-primary"
                      : "text-slate-600 hover:bg-slate-50 hover:text-secondary"
                  )}
                >
                  {link.name}
                </Link>
              ))}
              
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "block px-3 py-4 text-base font-bold rounded-lg transition-colors",
                    location.pathname === '/admin' ? "bg-blue-50 text-primary" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  Admin Panel
                </Link>
              )}

              <div className="pt-4 border-t border-slate-100 mt-4">
                {user ? (
                  <button
                    onClick={() => { signOut(); setIsOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-4 text-base font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { signIn(); setIsOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-4 text-base font-bold text-primary hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <User className="w-5 h-5" />
                    Sign In with Google
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
