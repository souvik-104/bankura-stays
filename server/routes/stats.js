import express from 'express';
import Hotel from '../models/Hotel.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Inquiry from '../models/Inquiry.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public summary stats for landing page
router.get('/public', async (_req, res) => {
  try {
    const [hotelStats, regionCount, reviewCount] = await Promise.all([
      Hotel.aggregate([
        {
          $group: {
            _id: null,
            totalHotels: { $sum: 1 },
            avgRating: { $avg: '$rating' },
            minPrice: { $min: '$pricePerNight' },
            maxPrice: { $max: '$pricePerNight' },
          },
        },
      ]),
      Hotel.distinct('region'),
      Review.countDocuments(),
    ]);

    const s = hotelStats[0] || { totalHotels: 0, avgRating: 0, minPrice: 0, maxPrice: 0 };
    return res.json({
      totalHotels: s.totalHotels,
      totalRegions: regionCount.length,
      avgRating: Math.round((s.avgRating || 0) * 10) / 10,
      minPrice: Math.round(s.minPrice || 0),
      maxPrice: Math.round(s.maxPrice || 0),
      totalReviews: reviewCount,
    });
  } catch (err) {
    console.error('Public stats error:', err);
    return res.status(500).json({ error: 'Failed to load stats' });
  }
});

// Admin full analytics dashboard
router.get('/', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [totalHotels, totalBookings, confirmedStats, openInquiries, byRegion, byCategory] =
      await Promise.all([
        Hotel.countDocuments(),
        Booking.countDocuments(),
        Booking.aggregate([
          { $match: { status: 'confirmed' } },
          {
            $group: {
              _id: null,
              revenue: { $sum: '$totalAmount' },
              nights: { $sum: '$nights' },
              count: { $sum: 1 },
            },
          },
        ]),
        Inquiry.countDocuments({ status: 'new' }),
        Hotel.aggregate([
          {
            $group: {
              _id: '$region',
              count: { $sum: 1 },
              avgPrice: { $avg: '$pricePerNight' },
            },
          },
          { $sort: { count: -1 } },
        ]),
        Hotel.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    const cs = confirmedStats[0] || { revenue: 0, nights: 0, count: 0 };

    return res.json({
      totalHotels,
      totalBookings,
      confirmedBookings: cs.count,
      totalRevenue: cs.revenue,
      totalNightsBooked: cs.nights,
      openInquiries,
      byRegion: byRegion.map((r) => ({
        region: r._id,
        count: r.count,
        avgPrice: Math.round(r.avgPrice),
      })),
      byCategory: byCategory.map((c) => ({ category: c._id, count: c.count })),
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ error: 'Failed to load analytics' });
  }
});

export default router;
