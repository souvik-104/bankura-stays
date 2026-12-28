import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Star,
  BadgeCheck,
  Landmark,
  Clock,
  TrainFront,
  Check,
  ChevronLeft,
  CheckCircle2,
  Users,
  BedDouble,
  Maximize2,
  Send,
  Printer,
} from 'lucide-react';
import { api, formatINR, formatDate } from '../lib/api';
import HotelMap from '../components/HotelMap';
import PaymentQRCard from '../components/PaymentQRCard';
import { useAuth } from '../context/AuthContext';

function getTodayISO(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().split('T')[0];
}

export default function HotelDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  // Booking form state
  const [selectedRoomType, setSelectedRoomType] = useState('');
  const [checkIn, setCheckIn] = useState(getTodayISO(2));
  const [checkOut, setCheckOut] = useState(getTodayISO(4));
  const [guests, setGuests] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI QR');
  const [transactionId, setTransactionId] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Review form state
  const [reviewForm, setReviewForm] = useState({
    userName: user?.name || '',
    rating: 5,
    stayType: 'Family',
    comment: '',
  });
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setConfirmedBooking(null);
    api
      .getHotel(slug)
      .then((res) => {
        setHotel(res.hotel);
        setReviews(res.reviews || []);
        setActiveImage(0);
        setSelectedRoomType(res.hotel.rooms?.[0]?.type || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user) {
      setGuestName((v) => v || user.name);
      setGuestEmail((v) => v || user.email);
      setReviewForm((f) => ({ ...f, userName: f.userName || user.name }));
    }
  }, [user]);

  const selectedRoom = useMemo(() => {
    if (!hotel) return null;
    return hotel.rooms?.find((r) => r.type === selectedRoomType) || hotel.rooms?.[0] || null;
  }, [hotel, selectedRoomType]);

  const pricing = useMemo(() => {
    const rate = selectedRoom?.pricePerNight || hotel?.pricePerNight || 0;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const valid = !Number.isNaN(d1.getTime()) && !Number.isNaN(d2.getTime()) && d2 > d1;
    const nights = valid ? Math.max(1, Math.round((d2 - d1) / 86400000)) : 1;
    const subtotal = rate * nights * roomsCount;
    const taxRate = rate > 7500 ? 18 : rate <= 1000 ? 0 : 12;
    const taxes = Math.round((subtotal * taxRate) / 100);
    return { rate, nights, valid, subtotal, taxRate, taxes, total: subtotal + taxes };
  }, [selectedRoom, hotel, checkIn, checkOut, roomsCount]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!pricing.valid) {
      setBookingError('Check-out date must be after check-in date.');
      return;
    }
    setBookingBusy(true);
    setBookingError('');
    try {
      const booking = await api.createBooking({
        hotelId: hotel._id,
        roomType: selectedRoom?.type || 'Standard Room',
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        guests: Number(guests),
        roomsCount: Number(roomsCount),
        paymentMethod,
        transactionId: paymentMethod === 'UPI QR' ? transactionId.trim() : '',
        specialRequests,
      });
      setConfirmedBooking(booking);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewBusy(true);
    setReviewMsg('');
    try {
      const res = await api.addReview(hotel._id, reviewForm);
      setReviews((prev) => [res.review, ...prev]);
      setHotel((prev) => ({
        ...prev,
        rating: res.rating,
        reviewCount: res.reviewCount,
      }));
      setReviewForm({ ...reviewForm, comment: '' });
      setReviewMsg('Thank you! Your review is now live in MongoDB.');
    } catch (err) {
      setReviewMsg(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="h-96 rounded-3xl bg-[#E7DCCB]/60 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-64 rounded-3xl bg-[#E7DCCB]/60 animate-pulse" />
          <div className="h-96 rounded-3xl bg-[#E7DCCB]/60 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-4xl font-bold text-[#1F1A17]">Property Not Found</h2>
        <p className="text-[#6E635B] mt-2">{error || 'This hotel may have been removed.'}</p>
        <Link
          to="/hotels"
          className="inline-block mt-6 px-6 py-3 rounded-full bg-[#A9472B] text-white text-sm font-semibold"
        >
          Back to All Bankura Hotels
        </Link>
      </div>
    );
  }

  const gallery = hotel.images?.length ? hotel.images : ['/images/region-bankura-town.jpg'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <Link
          to={`/hotels?region=${encodeURIComponent(hotel.region)}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E635B] hover:text-[#A9472B]"
        >
          <ChevronLeft className="w-4 h-4" /> Back to {hotel.region} Hotels
        </Link>
      </div>

      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#A9472B]/12 text-[#A9472B]">
            {hotel.region}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1F1A17] text-[#FAF6F0]">
            {hotel.category}
          </span>
          {hotel.isGovtProperty && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1E3A2F] text-[#FAF6F0] inline-flex items-center gap-1">
              <Landmark className="w-3.5 h-3.5" /> Official Govt / WBTDCL
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17] flex items-center gap-2.5 flex-wrap">
              {hotel.name}
              {hotel.verified && <BadgeCheck className="w-6 h-6 text-[#1E3A2F]" />}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#6E635B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#A9472B]" />
                {hotel.address} – {hotel.pinCode}
              </span>
              {hotel.phone && (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1A17]">
                  <Phone className="w-4 h-4 text-[#1E3A2F]" />
                  {hotel.phone}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-[#E7DCCB] shadow-sm shrink-0">
            <Star className="w-5 h-5 fill-[#B88A44] text-[#B88A44]" />
            <div>
              <div className="text-xl font-bold leading-none text-[#1F1A17]">
                {Number(hotel.rating).toFixed(1)} <span className="text-xs font-normal text-[#6E635B]">/ 5</span>
              </div>
              <div className="text-[11px] text-[#6E635B]">{hotel.reviewCount || 0} guest reviews</div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
        <div className="lg:col-span-8 h-[340px] sm:h-[440px] rounded-3xl overflow-hidden bg-[#EFE6D8] shadow-sm">
          <img
            src={gallery[activeImage]}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
          {gallery.slice(0, 3).map((img, i) => (
            <button
              key={`${img}-${i}`}
              onClick={() => setActiveImage(i)}
              className={`relative h-24 lg:h-[138px] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                activeImage === i ? 'border-[#A9472B] shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`${hotel.name} view ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Info Column */}
        <div className="lg:col-span-7 space-y-10">
          {/* Quick Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Clock, label: 'Check-In', val: hotel.checkIn || '12:00 PM' },
              { icon: Clock, label: 'Check-Out', val: hotel.checkOut || '11:00 AM' },
              { icon: TrainFront, label: 'Nearest Rail', val: hotel.nearestStation || 'Bankura Jn' },
              { icon: MapPin, label: 'Distance', val: hotel.distanceFromStation || 'Central' },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-2xl p-4 border border-[#E7DCCB]"
              >
                <item.icon className="w-4 h-4 text-[#A9472B] mb-2" />
                <div className="text-[11px] uppercase tracking-wider text-[#6E635B]">{item.label}</div>
                <div className="text-sm font-bold text-[#1F1A17] mt-0.5 truncate">{item.val}</div>
              </div>
            ))}
          </div>

          {/* Description & Highlights */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DCCB]">
            <h2 className="font-display text-3xl font-bold text-[#1F1A17] mb-3">
              About This Property
            </h2>
            <p className="text-sm sm:text-base text-[#4E453E] leading-relaxed">
              {hotel.description}
            </p>

            {hotel.highlights?.length > 0 && (
              <div className="mt-6 pt-6 border-t border-[#F0E7DA]">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#A9472B] mb-3">
                  Property Highlights
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {hotel.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-[#1F1A17]">
                      <Check className="w-4 h-4 text-[#1E3A2F] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Room Options */}
          <section>
            <h2 className="font-display text-3xl font-bold text-[#1F1A17] mb-4">
              Select Your Room
            </h2>
            <div className="space-y-4">
              {(hotel.rooms || []).map((room) => {
                const isSelected = selectedRoom?.type === room.type;
                return (
                  <div
                    key={room.type}
                    onClick={() => setSelectedRoomType(room.type)}
                    className={`bg-white rounded-2xl p-5 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#A9472B] shadow-md'
                        : 'border-[#E7DCCB] hover:border-[#C7B49E]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-2xl font-bold text-[#1F1A17]">
                            {room.type}
                          </h3>
                          {isSelected && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#A9472B] text-white text-[10px] font-bold uppercase">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#6E635B]">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" /> Up to {room.maxGuests} guests
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5" /> {room.bedType}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Maximize2 className="w-3.5 h-3.5" /> {room.sizeSqFt} sq.ft
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {(room.amenities || []).map((a) => (
                            <span
                              key={a}
                              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#4E453E] border border-[#EAE0D2]"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <div className="text-2xl font-bold text-[#1F1A17]">
                          {formatINR(room.pricePerNight)}
                        </div>
                        <div className="text-xs text-[#6E635B]">per night + GST</div>
                        <div className="text-[11px] font-semibold text-[#1E3A2F] mt-1">
                          {room.availableRooms} rooms available
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Amenities */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DCCB]">
            <h2 className="font-display text-3xl font-bold text-[#1F1A17] mb-4">Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(hotel.amenities || []).map((a) => (
                <div
                  key={a}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] text-sm font-medium text-[#1F1A17]"
                >
                  <Check className="w-4 h-4 text-[#A9472B] shrink-0" />
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Map Location */}
          <section>
            <h2 className="font-display text-3xl font-bold text-[#1F1A17] mb-4">
              Location in {hotel.region}
            </h2>
            <HotelMap hotels={[hotel]} selectedSlug={hotel.slug} height="340px" single />
          </section>

          {/* Reviews */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DCCB]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-3xl font-bold text-[#1F1A17]">
                Guest Reviews ({reviews.length})
              </h2>
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F1A17]">
                <Star className="w-4 h-4 fill-[#B88A44] text-[#B88A44]" />
                {Number(hotel.rating).toFixed(1)} avg
              </div>
            </div>

            {/* Write review form */}
            <form
              onSubmit={handleReviewSubmit}
              className="mb-8 p-5 rounded-2xl bg-[#FAF6F0] border border-[#E7DCCB] space-y-3"
            >
              <div className="text-sm font-bold text-[#1F1A17]">Share Your Stay Experience</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Your name"
                  value={reviewForm.userName}
                  onChange={(e) => setReviewForm({ ...reviewForm, userName: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                />
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
                <select
                  value={reviewForm.stayType}
                  onChange={(e) => setReviewForm({ ...reviewForm, stayType: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                >
                  {['Family', 'Couple', 'Solo', 'Friends', 'Business'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={2}
                placeholder="Tell future Bankura travellers what you loved..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={reviewBusy}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#1E3A2F] text-white text-xs font-semibold hover:bg-[#2B5041] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {reviewBusy ? 'Posting...' : 'Post Review'}
                </button>
                {reviewMsg && <span className="text-xs font-medium text-[#1E3A2F]">{reviewMsg}</span>}
              </div>
            </form>

            {/* Reviews list */}
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="pb-4 border-b border-[#F0E7DA] last:border-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-sm text-[#1F1A17]">{rev.userName}</span>
                      <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#6E635B]">
                        {rev.stayType}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-[#B88A44] text-[#B88A44]" />
                      <span className="text-xs font-bold">{rev.rating}.0</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm text-[#4E453E] leading-relaxed">{rev.comment}</p>
                  <div className="mt-1 text-[11px] text-[#9B8F85]">{formatDate(rev.createdAt)}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Booking Widget */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 bg-white rounded-3xl border border-[#E7DCCB] shadow-xl overflow-hidden">
            {confirmedBooking ? (
              <div className="p-7 text-center space-y-4">
                <CheckCircle2 className="w-16 h-16 text-[#1E3A2F] mx-auto" />
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B]">
                  Reservation Confirmed
                </div>
                <h3 className="font-display text-3xl font-bold text-[#1F1A17]">
                  Booking Ref: {confirmedBooking.bookingRef}
                </h3>
                <p className="text-sm text-[#6E635B]">
                  Saved securely in MongoDB for <strong>{confirmedBooking.guestName}</strong>.
                </p>

                <div className="text-left bg-[#FAF6F0] rounded-2xl p-4 space-y-2 text-sm border border-[#E7DCCB]">
                  <div className="flex justify-between">
                    <span className="text-[#6E635B]">Hotel</span>
                    <span className="font-semibold text-right">{confirmedBooking.hotelName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E635B]">Room</span>
                    <span className="font-semibold">{confirmedBooking.roomType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E635B]">Dates</span>
                    <span className="font-semibold">
                      {formatDate(confirmedBooking.checkIn)} → {formatDate(confirmedBooking.checkOut)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E635B]">Payment</span>
                    <span className="font-semibold">{confirmedBooking.paymentMethod}</span>
                  </div>
                  {confirmedBooking.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-[#6E635B]">UTR / Ref ID</span>
                      <span className="font-mono text-xs font-bold text-[#1E3A2F]">
                        {confirmedBooking.transactionId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#6E635B]">Status</span>
                    <span className="font-semibold capitalize text-[#1E3A2F]">
                      {confirmedBooking.status === 'pending'
                        ? 'Pending Payment Verification'
                        : confirmedBooking.status}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E6DACB] text-base font-bold text-[#1F1A17]">
                    <span>Total (incl. GST)</span>
                    <span>{formatINR(confirmedBooking.totalAmount)}</span>
                  </div>
                </div>

                {confirmedBooking.paymentMethod === 'UPI QR' && !confirmedBooking.transactionId && (
                  <PaymentQRCard
                    amount={confirmedBooking.totalAmount}
                    compact
                    showInput={false}
                  />
                )}

                <div className="flex gap-3 pt-2 no-print">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#1E3A2F] text-[#1E3A2F] text-sm font-semibold cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print
                  </button>
                  <Link
                    to="/bookings"
                    className="flex-1 py-2.5 rounded-full bg-[#1E3A2F] text-white text-sm font-semibold text-center"
                  >
                    My Bookings
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="px-6 py-5 bg-[#1E3A2F] text-[#FAF6F0] flex items-end justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-[#E8B86B] font-semibold">
                      {selectedRoom?.type || 'Direct Booking'}
                    </div>
                    <div className="text-3xl font-bold mt-0.5">
                      {formatINR(pricing.rate)}
                      <span className="text-sm font-normal text-[#D6E3DC]"> / night</span>
                    </div>
                  </div>
                  <div className="text-xs text-[#D6E3DC]">Free cancellation</div>
                </div>

                <form onSubmit={handleBookingSubmit} className="p-6 space-y-4">
                  {bookingError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                      {bookingError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Check-In
                      </label>
                      <input
                        type="date"
                        required
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Check-Out
                      </label>
                      <input
                        type="date"
                        required
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Guests
                      </label>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} Guest{n > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Rooms
                      </label>
                      <select
                        value={roomsCount}
                        onChange={(e) => setRoomsCount(Number(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} Room{n > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                      Guest Full Name *
                    </label>
                    <input
                      required
                      placeholder="e.g. Rohan Roy"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Email *
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="rohan@email.com"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                        Mobile *
                      </label>
                      <input
                        required
                        placeholder="+91 98300 XXXXX"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                      Payment Mode
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['UPI QR', 'Pay at Hotel', 'Card (Demo)'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setPaymentMethod(mode)}
                          className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                            paymentMethod === mode
                              ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                              : 'bg-[#FAF6F0] text-[#4E453E] border-[#DFD3C3]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'UPI QR' && (
                    <PaymentQRCard
                      amount={pricing.total}
                      transactionId={transactionId}
                      onTransactionIdChange={setTransactionId}
                    />
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
                      Special Request (Optional)
                    </label>
                    <input
                      placeholder="Early check-in, temple cab, veg Bengali thali..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                    />
                  </div>

                  {/* Price Breakdown */}
                  <div className="pt-4 border-t border-[#EFE6D8] space-y-2 text-sm">
                    <div className="flex justify-between text-[#4E453E]">
                      <span>
                        {formatINR(pricing.rate)} × {pricing.nights} night
                        {pricing.nights > 1 ? 's' : ''} × {roomsCount} room
                        {roomsCount > 1 ? 's' : ''}
                      </span>
                      <span className="font-medium">{formatINR(pricing.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#4E453E]">
                      <span>Hotel GST ({pricing.taxRate}%)</span>
                      <span className="font-medium">{formatINR(pricing.taxes)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#EFE6D8] text-base font-bold text-[#1F1A17]">
                      <span>Total Payable</span>
                      <span className="text-[#A9472B]">{formatINR(pricing.total)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingBusy}
                    className="w-full py-3.5 rounded-full bg-[#A9472B] text-white font-semibold text-sm hover:bg-[#87361F] transition-colors shadow-md disabled:opacity-60 cursor-pointer"
                  >
                    {bookingBusy ? 'Confirming Reservation...' : 'Confirm Instant Booking'}
                  </button>
                  <p className="text-[11px] text-center text-[#6E635B]">
                    {paymentMethod === 'UPI QR'
                      ? 'Scan the QR above to pay directly via any UPI app. Bookings & UTR references are saved to MongoDB.'
                      : 'Server-verified pricing stored directly in MongoDB.'}
                  </p>
                </form>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
