import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    maxGuests: { type: Number, default: 2, min: 1 },
    sizeSqFt: { type: Number, default: 240 },
    bedType: { type: String, default: 'Queen Bed' },
    amenities: [{ type: String }],
    availableRooms: { type: Number, default: 5, min: 0 },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    region: {
      type: String,
      required: true,
      enum: [
        'Bankura Town',
        'Bishnupur',
        'Joypur Forest',
        'Mukutmanipur',
        'Susunia & Biharinath',
      ],
    },
    subArea: { type: String, default: '' },
    category: {
      type: String,
      required: true,
      enum: [
        'Luxury Resort',
        'Heritage Stay',
        'Eco-Resort',
        'Mid-Range Hotel',
        'Budget Lodge',
        'Govt Tourism Lodge',
      ],
    },
    pricePerNight: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    address: { type: String, required: true, trim: true },
    pinCode: { type: String, default: '722101' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    distanceFromStation: { type: String, default: '' },
    nearestStation: { type: String, default: 'Bankura Junction' },
    shortTagline: { type: String, default: '' },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    amenities: [{ type: String }],
    rooms: [roomSchema],
    images: [{ type: String }],
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    featured: { type: Boolean, default: false },
    verified: { type: Boolean, default: true },
    isGovtProperty: { type: Boolean, default: false },
    checkIn: { type: String, default: '12:00 PM' },
    checkOut: { type: String, default: '11:00 AM' },
  },
  { timestamps: true }
);

hotelSchema.index({ region: 1, category: 1, pricePerNight: 1 });
hotelSchema.index({ name: 'text', address: 'text', description: 'text', region: 'text' });

export default mongoose.model('Hotel', hotelSchema);
