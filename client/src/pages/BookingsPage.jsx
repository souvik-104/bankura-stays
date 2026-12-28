import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CalendarCheck, MapPin, Printer, XCircle, CheckCircle2 } from 'lucide-react';
import { api, formatINR, formatDate } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function BookingsPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('email'); // email | ref
  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setLoading(true);
      api
        .getBookings()
        .then((res) => {
          setBookings(res || []);
          setSearched(true);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.getBookings(
        mode === 'ref' ? { ref: query.trim() } : { email: query.trim() }
      );
      setBookings(res || []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel reservation ${booking.bookingRef} at ${booking.hotelName}?`)) {
      return;
    }
    try {
      const updated = await api.cancelBooking(booking._id, booking.guestEmail);
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-2">
          Guest Reservations
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
          Manage Your Bookings
        </h1>
        <p className="text-sm text-[#6E635B] mt-2">
          Look up any reservation by guest email or booking reference (try sample ref{' '}
          <button
            onClick={() => {
              setMode('ref');
              setQuery('BNK-JPR101');
            }}
            className="font-bold text-[#A9472B] underline cursor-pointer"
          >
            BNK-JPR101
          </button>
          ).
        </p>
      </div>

      {/* Lookup Card */}
      <form
        onSubmit={handleLookup}
        className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7DCCB] shadow-sm mb-8 space-y-4 no-print"
      >
        <div className="flex gap-2">
          {[
            { id: 'email', label: 'Search by Email' },
            { id: 'ref', label: 'Search by Booking Ref' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-[#1E3A2F] text-[#FAF6F0]'
                  : 'bg-[#FAF6F0] text-[#4E453E] hover:bg-[#EFE6D8]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6E635B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type={mode === 'email' ? 'email' : 'text'}
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'email' ? 'guest@bankurastays.in' : 'e.g. BNK-JPR101'
              }
              className="w-full pl-11 pr-4 py-3 rounded-full bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] transition-colors cursor-pointer"
          >
            {loading ? 'Searching...' : 'Find Booking'}
          </button>
        </div>

        {error && <div className="text-xs text-red-600">{error}</div>}
      </form>

      {/* Results */}
      {searched && bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7DCCB] p-12 text-center">
          <CalendarCheck className="w-12 h-12 text-[#C7B49E] mx-auto mb-3" />
          <h3 className="font-display text-3xl font-bold text-[#1F1A17]">No bookings found</h3>
          <p className="text-sm text-[#6E635B] mt-1">
            Double check your email address or booking reference, or explore hotels to book a stay.
          </p>
          <Link
            to="/hotels"
            className="inline-block mt-5 px-6 py-2.5 rounded-full bg-[#1E3A2F] text-white text-sm font-semibold"
          >
            Explore Bankura Hotels
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-3xl border border-[#E7DCCB] overflow-hidden shadow-sm flex flex-col md:flex-row"
            >
              <div className="md:w-56 h-48 md:h-auto shrink-0 bg-[#EFE6D8]">
                <img
                  src={b.hotelImage || '/images/region-bankura-town.jpg'}
                  alt={b.hotelName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#E6DACB] text-[#1F1A17]">
                      {b.bookingRef}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        b.status === 'confirmed'
                          ? 'bg-[#1E3A2F]/12 text-[#1E3A2F]'
                          : b.status === 'cancelled'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {b.status === 'confirmed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {b.status}
                    </span>
                  </div>

                  <Link
                    to={`/hotels/${b.hotelSlug}`}
                    className="font-display text-2xl sm:text-3xl font-bold text-[#1F1A17] hover:text-[#A9472B]"
                  >
                    {b.hotelName}
                  </Link>
                  <div className="text-xs text-[#6E635B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#A9472B]" />
                    {b.hotelRegion} • {b.roomType}
                  </div>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <div className="text-[#6E635B]">Check-in</div>
                      <div className="font-semibold text-[#1F1A17]">{formatDate(b.checkIn)}</div>
                    </div>
                    <div>
                      <div className="text-[#6E635B]">Check-out</div>
                      <div className="font-semibold text-[#1F1A17]">{formatDate(b.checkOut)}</div>
                    </div>
                    <div>
                      <div className="text-[#6E635B]">Guests / Rooms</div>
                      <div className="font-semibold text-[#1F1A17]">
                        {b.guests} guest{b.guests > 1 ? 's' : ''} • {b.roomsCount} room
                        {b.roomsCount > 1 ? 's' : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6E635B]">Total (incl. GST)</div>
                      <div className="font-bold text-[#A9472B] text-sm">
                        {formatINR(b.totalAmount)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F0E7DA] flex flex-wrap items-center justify-between gap-3 no-print">
                  <div className="text-xs text-[#6E635B]">
                    Booked by <strong>{b.guestName}</strong> ({b.guestEmail}) •{' '}
                    <span className="font-medium text-[#1F1A17]">{b.paymentMethod}</span>
                    {b.transactionId ? ` • UTR: ${b.transactionId}` : ''}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DFD3C3] text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Receipt
                    </button>
                    {b.status !== 'cancelled' && (
                      <button
                        onClick={() => handleCancel(b)}
                        className="px-3.5 py-1.5 rounded-full border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
