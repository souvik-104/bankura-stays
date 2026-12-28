import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Building2,
  CalendarCheck,
  IndianRupee,
  Inbox,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Database,
} from 'lucide-react';
import { api, formatINR, formatDate, REGIONS_META, CATEGORIES } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_HOTEL_FORM = {
  name: '',
  region: 'Bankura Town',
  subArea: '',
  category: 'Mid-Range Hotel',
  pricePerNight: 2500,
  address: '',
  pinCode: '722101',
  phone: '',
  shortTagline: '',
  description: '',
  distanceFromStation: '',
  amenitiesText: 'Free Wi-Fi, Restaurant, Parking, AC',
  featured: false,
  isGovtProperty: false,
  lat: 23.2324,
  lng: 87.0784,
};

export default function AdminPage() {
  const { user, login, register, logout } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState('overview'); // overview | hotels | bookings | inquiries
  const [stats, setStats] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [health, setHealth] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [hotelForm, setHotelForm] = useState(EMPTY_HOTEL_FORM);
  const [saving, setSaving] = useState(false);

  const loadDashboard = async () => {
    try {
      const [s, h, b, inq, hl] = await Promise.all([
        api.adminStats(),
        api.getHotels({ limit: 100 }),
        api.getBookings({ all: 'true' }),
        api.getInquiries(),
        api.health(),
      ]);
      setStats(s);
      setHotels(h.hotels || []);
      setBookings(b || []);
      setInquiries(inq || []);
      setHealth(hl);
    } catch (err) {
      console.error('Admin load error:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboard();
    }
  }, [user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      if (authMode === 'login') {
        await login(authForm.email, authForm.password);
      } else {
        await register(authForm.name, authForm.email, authForm.password);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const openAddHotel = () => {
    setEditingId(null);
    setHotelForm(EMPTY_HOTEL_FORM);
    setModalOpen(true);
  };

  const openEditHotel = (hotel) => {
    setEditingId(hotel._id);
    setHotelForm({
      name: hotel.name,
      region: hotel.region,
      subArea: hotel.subArea || '',
      category: hotel.category,
      pricePerNight: hotel.pricePerNight,
      address: hotel.address,
      pinCode: hotel.pinCode || '722101',
      phone: hotel.phone || '',
      shortTagline: hotel.shortTagline || '',
      description: hotel.description,
      distanceFromStation: hotel.distanceFromStation || '',
      amenitiesText: (hotel.amenities || []).join(', '),
      featured: !!hotel.featured,
      isGovtProperty: !!hotel.isGovtProperty,
      lat: hotel.coordinates?.lat || 23.2324,
      lng: hotel.coordinates?.lng || 87.0784,
    });
    setModalOpen(true);
  };

  const handleSaveHotel = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const regionImageMap = {
        Bishnupur: '/images/region-bishnupur.jpg',
        Mukutmanipur: '/images/region-mukutmanipur.jpg',
        'Joypur Forest': '/images/region-joypur.jpg',
        'Susunia & Biharinath': '/images/region-susunia.jpg',
        'Bankura Town': '/images/region-bankura-town.jpg',
      };
      const payload = {
        name: hotelForm.name,
        region: hotelForm.region,
        subArea: hotelForm.subArea,
        category: hotelForm.category,
        pricePerNight: Number(hotelForm.pricePerNight),
        address: hotelForm.address,
        pinCode: hotelForm.pinCode,
        phone: hotelForm.phone,
        shortTagline: hotelForm.shortTagline,
        description: hotelForm.description,
        distanceFromStation: hotelForm.distanceFromStation,
        amenities: hotelForm.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        featured: hotelForm.featured,
        isGovtProperty: hotelForm.isGovtProperty,
        coordinates: {
          lat: Number(hotelForm.lat),
          lng: Number(hotelForm.lng),
        },
      };

      if (!editingId) {
        payload.images = [
          regionImageMap[hotelForm.region] || '/images/region-bankura-town.jpg',
          '/images/room-deluxe.jpg',
        ];
        await api.createHotel(payload);
      } else {
        await api.updateHotel(editingId, payload);
      }
      setModalOpen(false);
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHotel = async (hotel) => {
    if (!window.confirm(`Delete "${hotel.name}" permanently from MongoDB?`)) return;
    try {
      await api.deleteHotel(hotel._id);
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      await api.updateBookingStatus(id, status);
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMarkReviewed = async (id) => {
    try {
      await api.markInquiryReviewed(id);
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    }
  };

  // Auth Gate
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#E7DCCB] shadow-xl overflow-hidden">
          <div className="bg-[#1E3A2F] text-[#FAF6F0] p-7 text-center">
            <div className="w-12 h-12 rounded-full bg-[#A9472B] flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-bold">Partner & Admin Portal</h1>
            <p className="text-xs text-[#D6E3DC] mt-1">
              Sign in with JWT auth to manage Bankura hotels & bookings
            </p>
          </div>

          <div className="p-7 space-y-5">
            <div className="flex p-1 rounded-full bg-[#FAF6F0] border border-[#E7DCCB]">
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setAuthMode(m);
                    setAuthError('');
                  }}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    authMode === m ? 'bg-[#1E3A2F] text-white' : 'text-[#6E635B]'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Create Guest Account'}
                </button>
              ))}
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#4E453E] mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="admin@bankurastays.in"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E453E] mb-1">Password</label>
                <input
                  required
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] transition-colors cursor-pointer"
              >
                {authBusy ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Register'}
              </button>
            </form>

            {/* Quick demo credentials helper */}
            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E7DCCB] text-xs space-y-2">
              <div className="font-bold text-[#1F1A17]">Demo Credentials</div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6E635B]">
                  Admin: <code>admin@bankurastays.in</code> / <code>admin123</code>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthForm({
                      name: '',
                      email: 'admin@bankurastays.in',
                      password: 'admin123',
                    });
                  }}
                  className="text-[#A9472B] font-bold hover:underline cursor-pointer shrink-0"
                >
                  Fill
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6E635B]">
                  Guest: <code>guest@bankurastays.in</code> / <code>guest123</code>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthForm({
                      name: '',
                      email: 'guest@bankurastays.in',
                      password: 'guest123',
                    });
                  }}
                  className="text-[#1E3A2F] font-bold hover:underline cursor-pointer shrink-0"
                >
                  Fill
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl p-10 border border-[#E7DCCB]">
          <h2 className="font-display text-4xl font-bold text-[#1F1A17]">
            Signed in as Guest ({user.name})
          </h2>
          <p className="text-sm text-[#6E635B] mt-2">
            Admin CRUD controls require an administrator account. You can view your bookings on the
            My Bookings page or sign out to switch to the demo admin account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <a
              href="/bookings"
              className="px-5 py-2.5 rounded-full bg-[#1E3A2F] text-white text-sm font-semibold"
            >
              My Bookings
            </a>
            <button
              onClick={logout}
              className="px-5 py-2.5 rounded-full border border-[#A9472B] text-[#A9472B] text-sm font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-1">
            <Database className="w-3.5 h-3.5" />
            MongoDB ({health?.database?.mode || 'connected'}) • Admin Console
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
            Bankura Stays Dashboard
          </h1>
        </div>
        <button
          onClick={openAddHotel}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] transition-colors shadow-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Add New Hotel
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[#E6DACB] pb-3">
        {[
          { id: 'overview', label: 'Overview & Analytics' },
          { id: 'hotels', label: `Hotels (${hotels.length})` },
          { id: 'bookings', label: `Bookings (${bookings.length})` },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[#1E3A2F] text-[#FAF6F0]'
                : 'bg-white text-[#4E453E] border border-[#E7DCCB] hover:border-[#1E3A2F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Building2, label: 'Total Properties', value: stats.totalHotels, color: 'bg-[#A9472B]/12 text-[#A9472B]' },
              { icon: CalendarCheck, label: 'Total Bookings', value: stats.totalBookings, color: 'bg-[#1E3A2F]/12 text-[#1E3A2F]' },
              { icon: IndianRupee, label: 'Confirmed Revenue', value: formatINR(stats.totalRevenue), color: 'bg-[#B88A44]/15 text-[#8A652A]' },
              { icon: Inbox, label: 'Open Inquiries', value: stats.openInquiries, color: 'bg-[#2B5041]/12 text-[#2B5041]' },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-2xl p-6 border border-[#E7DCCB] shadow-sm">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                  <card.icon className="w-5 h-5" />
                </div>
                <div className="text-xs uppercase tracking-wider text-[#6E635B] font-semibold">
                  {card.label}
                </div>
                <div className="text-3xl font-bold text-[#1F1A17] mt-1">{card.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-[#E7DCCB]">
              <h3 className="font-display text-2xl font-bold text-[#1F1A17] mb-5">
                Properties by Bankura Region
              </h3>
              <div className="space-y-4">
                {stats.byRegion.map((r) => {
                  const pct = Math.max(8, Math.round((r.count / Math.max(1, stats.totalHotels)) * 100));
                  return (
                    <div key={r.region}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold text-[#1F1A17]">{r.region}</span>
                        <span className="text-[#6E635B]">
                          {r.count} stays • avg {formatINR(r.avgPrice)}
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-[#F2EBE0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#A9472B]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#E7DCCB]">
              <h3 className="font-display text-2xl font-bold text-[#1F1A17] mb-5">
                Mix by Property Category
              </h3>
              <div className="space-y-4">
                {stats.byCategory.map((c) => {
                  const pct = Math.max(8, Math.round((c.count / Math.max(1, stats.totalHotels)) * 100));
                  return (
                    <div key={c.category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold text-[#1F1A17]">{c.category}</span>
                        <span className="text-[#6E635B]">{c.count} properties</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#F2EBE0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1E3A2F]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HOTELS CRUD TABLE */}
      {tab === 'hotels' && (
        <div className="bg-white rounded-3xl border border-[#E7DCCB] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6F0] border-b border-[#E7DCCB] text-xs uppercase tracking-wider text-[#6E635B]">
                <tr>
                  <th className="py-3.5 px-5">Hotel Name</th>
                  <th className="py-3.5 px-4">Region</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Tariff</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA]">
                {hotels.map((h) => (
                  <tr key={h._id} className="hover:bg-[#FAF6F0]/60">
                    <td className="py-3.5 px-5 font-semibold text-[#1F1A17]">
                      {h.name}
                      {h.featured && (
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-[#A9472B]/12 text-[#A9472B]">
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#4E453E]">{h.region}</td>
                    <td className="py-3.5 px-4 text-[#4E453E]">{h.category}</td>
                    <td className="py-3.5 px-4 font-semibold">{formatINR(h.pricePerNight)}</td>
                    <td className="py-3.5 px-4">★ {Number(h.rating).toFixed(1)}</td>
                    <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditHotel(h)}
                        className="p-2 rounded-lg text-[#1E3A2F] hover:bg-[#1E3A2F]/10 cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteHotel(h)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOKINGS TABLE */}
      {tab === 'bookings' && (
        <div className="bg-white rounded-3xl border border-[#E7DCCB] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6F0] border-b border-[#E7DCCB] text-xs uppercase tracking-wider text-[#6E635B]">
                <tr>
                  <th className="py-3.5 px-5">Ref</th>
                  <th className="py-3.5 px-4">Guest</th>
                  <th className="py-3.5 px-4">Hotel</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA]">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-[#FAF6F0]/60">
                    <td className="py-3.5 px-5 font-mono text-xs font-bold">{b.bookingRef}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#1F1A17]">{b.guestName}</div>
                      <div className="text-xs text-[#6E635B]">{b.guestEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#4E453E]">
                      <div>{b.hotelName}</div>
                      <div className="text-xs text-[#6E635B]">{b.roomType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4E453E]">
                      {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#A9472B]">
                      <div>{formatINR(b.totalAmount)}</div>
                      <div className="text-[10px] font-normal text-[#6E635B]">
                        {b.paymentMethod}
                        {b.transactionId ? ` • UTR: ${b.transactionId}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <select
                        value={b.status}
                        onChange={(e) => handleBookingStatus(b._id, e.target.value)}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold border border-[#DFD3C3] bg-[#FAF6F0] cursor-pointer"
                      >
                        <option value="confirmed">confirmed</option>
                        <option value="pending">pending</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INQUIRIES */}
      {tab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E7DCCB] text-sm text-[#6E635B]">
              No partner listing requests submitted yet. Use “List Property” in the top bar to test
              this MongoDB collection.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq._id}
                className="bg-white rounded-2xl p-5 border border-[#E7DCCB] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[#1F1A17]">
                      {inq.propertyName || 'General Inquiry'}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#A9472B] font-semibold">
                      {inq.region}
                    </span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                        inq.status === 'reviewed'
                          ? 'bg-[#1E3A2F]/12 text-[#1E3A2F]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#4E453E]">{inq.message}</p>
                  <div className="text-xs text-[#6E635B] mt-1">
                    {inq.name} • {inq.email} • {inq.phone}
                  </div>
                </div>
                {inq.status !== 'reviewed' && (
                  <button
                    onClick={() => handleMarkReviewed(inq._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E3A2F] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark Reviewed
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD / EDIT HOTEL MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF6F0] rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-[#E7DCCB] shadow-2xl">
            <div className="sticky top-0 px-6 py-4 bg-[#1E3A2F] text-[#FAF6F0] flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold">
                {editingId ? 'Edit Hotel' : 'Add New Bankura Hotel'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHotel} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Hotel Name *</label>
                  <input
                    required
                    value={hotelForm.name}
                    onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Region *</label>
                  <select
                    value={hotelForm.region}
                    onChange={(e) => setHotelForm({ ...hotelForm, region: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  >
                    {REGIONS_META.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={hotelForm.category}
                    onChange={(e) => setHotelForm({ ...hotelForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tariff / Night (₹) *</label>
                  <input
                    type="number"
                    required
                    min="300"
                    value={hotelForm.pricePerNight}
                    onChange={(e) => setHotelForm({ ...hotelForm, pricePerNight: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Sub-Area</label>
                  <input
                    value={hotelForm.subArea}
                    onChange={(e) => setHotelForm({ ...hotelForm, subArea: e.target.value })}
                    placeholder="e.g. Lal Bazar"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Address *</label>
                <input
                  required
                  value={hotelForm.address}
                  onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    value={hotelForm.phone}
                    onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={hotelForm.lat}
                    onChange={(e) => setHotelForm({ ...hotelForm, lat: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={hotelForm.lng}
                    onChange={(e) => setHotelForm({ ...hotelForm, lng: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Tagline</label>
                <input
                  value={hotelForm.shortTagline}
                  onChange={(e) => setHotelForm({ ...hotelForm, shortTagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={hotelForm.description}
                  onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  value={hotelForm.amenitiesText}
                  onChange={(e) => setHotelForm({ ...hotelForm, amenitiesText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-6 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hotelForm.featured}
                    onChange={(e) => setHotelForm({ ...hotelForm, featured: e.target.checked })}
                    className="accent-[#A9472B]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hotelForm.isGovtProperty}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, isGovtProperty: e.target.checked })
                    }
                    className="accent-[#1E3A2F]"
                  />
                  Govt / WBTDCL Property
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E6DACB]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#DFD3C3] text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
