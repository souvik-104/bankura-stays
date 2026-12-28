import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Compass, ShieldCheck, CalendarCheck, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenListHotel }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-[#A9472B]'
        : 'text-[#1F1A17]/80 hover:text-[#A9472B]'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAF6F0]/95 backdrop-blur-md shadow-sm border-b border-[#E6DACB]'
          : 'bg-[#FAF6F0]/90 backdrop-blur-sm border-b border-[#E6DACB]/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-full bg-[#A9472B] flex items-center justify-center text-[#FAF6F0] shadow-sm group-hover:bg-[#87361F] transition-colors">
              <Compass className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-2xl font-bold tracking-tight text-[#1F1A17]">
                Bankura <span className="text-[#A9472B]">Stays</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#6E635B] font-semibold">
                West Bengal • India
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/hotels" className={linkClass}>
              All Hotels
            </NavLink>
            <NavLink to="/destinations" className={linkClass}>
              Regions
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck className="w-4 h-4" />
                My Bookings
              </span>
            </NavLink>
            <NavLink to="/admin" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Partner / Admin
              </span>
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenListHotel}
              className="text-sm font-semibold px-4 py-2 rounded-full border border-[#A9472B]/40 text-[#A9472B] hover:bg-[#A9472B] hover:text-[#FAF6F0] transition-colors cursor-pointer"
            >
              List Property
            </button>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-[#E0D4C4]">
                <button
                  onClick={() => navigate(user.role === 'admin' ? '/admin' : '/bookings')}
                  className="flex items-center gap-2 text-sm font-medium text-[#1F1A17] hover:text-[#A9472B] cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-[#1E3A2F] text-[#FAF6F0] flex items-center justify-center text-xs font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Sign out"
                  className="p-2 text-[#6E635B] hover:text-[#A9472B] rounded-full hover:bg-[#EFE6D8] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full bg-[#1E3A2F] text-[#FAF6F0] hover:bg-[#2B5041] transition-colors"
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-lg text-[#1F1A17] hover:bg-[#EFE6D8]"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6DACB] bg-[#FAF6F0] px-4 py-4 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-3">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/hotels" onClick={() => setMobileOpen(false)} className={linkClass}>
              All Hotels
            </NavLink>
            <NavLink to="/destinations" onClick={() => setMobileOpen(false)} className={linkClass}>
              Regions
            </NavLink>
            <NavLink to="/bookings" onClick={() => setMobileOpen(false)} className={linkClass}>
              My Bookings
            </NavLink>
            <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={linkClass}>
              Partner / Admin Portal
            </NavLink>
          </div>
          <div className="pt-3 border-t border-[#E6DACB] flex gap-2">
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenListHotel();
              }}
              className="flex-1 text-sm font-semibold py-2.5 rounded-full border border-[#A9472B] text-[#A9472B]"
            >
              List Property
            </button>
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex-1 text-sm font-semibold py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF6F0]"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center text-sm font-semibold py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF6F0]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
