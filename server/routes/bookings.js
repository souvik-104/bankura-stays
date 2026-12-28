import express from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Hotel from '../models/Hotel.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function generateRef() {
  return `BNK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

// GET /api/bookings — admin gets all, users get own or lookup by email/ref
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { email, ref, all } = req.query;

    if (all === 'true' && req.user?.role === 'admin') {
      const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
      return res.json(bookings);
    }

    if (ref && String(ref).trim()) {
      const booking = await Booking.findOne({
        bookingRef: String(ref).trim().toUpperCase(),
      }).lean();
      return res.json(booking ? [booking] : []);
    }

    if (email && String(email).trim()) {
      const bookings = await Booking.find({
        guestEmail: String(email).trim().toLowerCase(),
      })
        .sort({ createdAt: -1 })
        .lean();
      return res.json(bookings);
    }

    if (req.user) {
      const query =
        req.user.role === 'admin'
          ? {}
          : { $or: [{ user: req.user._id }, { guestEmail: req.user.email }] };
      const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();
      return res.json(bookings);
    }

    return res.status(400).json({ error: 'Please provide an email or booking reference to look up bookings.' });
  } catch (err) {
    console.error('List bookings error:', err);
    return res.status(500).json({ error: 'Failed to load bookings' });
  }
});

// POST /api/bookings — create booking with server-side GST & total calculation
router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      hotelId,
      roomType,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests = 2,
      roomsCount = 1,
      specialRequests = '',
      paymentMethod = 'UPI QR',
      transactionId = '',
    } = req.body;

    if (!hotelId || !mongoose.Types.ObjectId.isValid(hotelId)) {
      return res.status(400).json({ error: 'Valid hotel is required' });
    }
    if (!guestName || !guestEmail || !guestPhone || !checkIn || !checkOut) {
      return res.status(400).json({ error: 'Please fill in all required guest and date fields' });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    if (Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime()) || outDate <= inDate) {
      return res.status(400).json({ error: 'Check-out date must be after check-in date' });
    }

    const nights = Math.max(1, Math.round((outDate - inDate) / (1000 * 60 * 60 * 24)));
    const safeRoomsCount = Math.max(1, Math.min(10, Number(roomsCount) || 1));
    const safeGuests = Math.max(1, Math.min(20, Number(guests) || 1));

    const matchedRoom =
      hotel.rooms.find((r) => r.type === roomType) || hotel.rooms[0];
    const pricePerNight = matchedRoom ? matchedRoom.pricePerNight : hotel.pricePerNight;
    const selectedRoomType = matchedRoom ? matchedRoom.type : roomType || 'Standard Room';

    const subtotal = pricePerNight * nights * safeRoomsCount;
    // Standard Indian GST slabs for hotels: 12% up to ₹7,500/night, 18% above
    const taxRate = pricePerNight > 7500 ? 18 : pricePerNight <= 1000 ? 0 : 12;
    const taxes = Math.round((subtotal * taxRate) / 100);
    const totalAmount = subtotal + taxes;

    const booking = await Booking.create({
      bookingRef: generateRef(),
      hotel: hotel._id,
      hotelName: hotel.name,
      hotelRegion: hotel.region,
      hotelSlug: hotel.slug,
      hotelImage: hotel.images?.[0] || '',
      roomType: selectedRoomType,
      user: req.user?._id || null,
      guestName: String(guestName).trim(),
      guestEmail: String(guestEmail).trim().toLowerCase(),
      guestPhone: String(guestPhone).trim(),
      checkIn: inDate,
      checkOut: outDate,
      nights,
      guests: safeGuests,
      roomsCount: safeRoomsCount,
      pricePerNight,
      subtotal,
      taxRate,
      taxes,
      totalAmount,
      specialRequests: String(specialRequests || '').trim(),
      paymentMethod,
      transactionId: String(transactionId || '').trim(),
      status: paymentMethod === 'UPI QR' && transactionId ? 'pending' : 'confirmed',
    });

    return res.status(201).json(booking);
  } catch (err) {
    console.error('Create booking error:', err);
    return res.status(500).json({ error: 'Failed to create booking' });
  }
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body || {};

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const isAdmin = req.user?.role === 'admin';
    const isOwner =
      (req.user && booking.user && String(booking.user) === String(req.user._id)) ||
      (req.user && booking.guestEmail === req.user.email) ||
      (email && booking.guestEmail === String(email).trim().toLowerCase());

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();
    return res.json(booking);
  } catch (err) {
    console.error('Cancel booking error:', err);
    return res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// PATCH /api/bookings/:id/status (Admin)
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['confirmed', 'pending', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    return res.json(booking);
  } catch (err) {
    console.error('Status update error:', err);
    return res.status(500).json({ error: 'Failed to update status' });
  }
});

export default router;
