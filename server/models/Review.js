import mongoose from 'mongoose';
import Hotel from './Hotel.js';

const reviewSchema = new mongoose.Schema(
  {
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    stayType: {
      type: String,
      enum: ['Family', 'Couple', 'Solo', 'Friends', 'Business'],
      default: 'Family',
    },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

reviewSchema.index({ hotel: 1, createdAt: -1 });

export async function recalculateHotelRating(hotelId) {
  const stats = await mongoose.model('Review').aggregate([
    { $match: { hotel: new mongoose.Types.ObjectId(hotelId) } },
    {
      $group: {
        _id: '$hotel',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Hotel.findByIdAndUpdate(hotelId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    });
  }
}

export default mongoose.model('Review', reviewSchema);
