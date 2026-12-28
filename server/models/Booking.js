import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, required: true, unique: true, uppercase: true },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    hotelName: { type: String, required: true },
    hotelRegion: { type: String, required: true },
    hotelSlug: { type: String, required: true },
    hotelImage: { type: String, default: '' },
    roomType: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    guestName: { type: String, required: true, trim: true },
    guestEmail: { type: String, required: true, lowercase: true, trim: true },
    guestPhone: { type: String, required: true, trim: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    nights: { type: Number, required: true, min: 1 },
    guests: { type: Number, required: true, min: 1 },
    roomsCount: { type: Number, required: true, min: 1 },
    pricePerNight: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, required: true, default: 12 },
    taxes: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    specialRequests: { type: String, default: '', trim: true },
    paymentMethod: {
      type: String,
      enum: ['Pay at Hotel', 'UPI QR', 'UPI (Demo)', 'Card (Demo)'],
      default: 'UPI QR',
    },
    transactionId: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['confirmed', 'pending', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ guestEmail: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });

export default mongoose.model('Booking', bookingSchema);
