import express from 'express';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel.js';
import Review, { recalculateHotelRating } from '../models/Review.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// GET /api/hotels/regions — MongoDB aggregation summary per region
router.get('/regions', async (_req, res) => {
  try {
    const regions = await Hotel.aggregate([
      {
        $group: {
          _id: '$region',
          count: { $sum: 1 },
          minPrice: { $min: '$pricePerNight' },
          maxPrice: { $max: '$pricePerNight' },
          avgPrice: { $avg: '$pricePerNight' },
          avgRating: { $avg: '$rating' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return res.json(
      regions.map((r) => ({
        region: r._id,
        count: r.count,
        minPrice: Math.round(r.minPrice),
        maxPrice: Math.round(r.maxPrice),
        avgPrice: Math.round(r.avgPrice),
        avgRating: Math.round(r.avgRating * 10) / 10,
      }))
    );
  } catch (err) {
    console.error('Regions aggregation error:', err);
    return res.status(500).json({ error: 'Failed to load regions' });
  }
});

// GET /api/hotels — filtered, sorted hotel directory
router.get('/', async (req, res) => {
  try {
    const {
      region,
      category,
      search,
      minPrice,
      maxPrice,
      minRating,
      amenity,
      featured,
      sort = 'featured',
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};

    if (region && region !== 'All') {
      filter.region = region;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerNight = {};
      if (minPrice !== '' && minPrice !== undefined) filter.pricePerNight.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.pricePerNight.$lte = Number(maxPrice);
      if (Object.keys(filter.pricePerNight).length === 0) delete filter.pricePerNight;
    }
    if (minRating !== undefined && minRating !== '') {
      filter.rating = { $gte: Number(minRating) };
    }
    if (amenity) {
      const amenitiesList = Array.isArray(amenity)
        ? amenity
        : String(amenity).split(',').filter(Boolean);
      if (amenitiesList.length > 0) {
        filter.amenities = { $all: amenitiesList };
      }
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { region: regex },
        { subArea: regex },
        { address: regex },
        { category: regex },
        { description: regex },
        { shortTagline: regex },
      ];
    }

    let sortObj = { featured: -1, rating: -1, reviewCount: -1 };
    if (sort === 'price_asc') sortObj = { pricePerNight: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerNight: -1 };
    else if (sort === 'rating_desc') sortObj = { rating: -1, reviewCount: -1 };
    else if (sort === 'name_asc') sortObj = { name: 1 };

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
    const skip = (safePage - 1) * safeLimit;

    const [hotels, total] = await Promise.all([
      Hotel.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
      Hotel.countDocuments(filter),
    ]);

    return res.json({
      hotels,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
    });
  } catch (err) {
    console.error('List hotels error:', err);
    return res.status(500).json({ error: 'Failed to load hotels' });
  }
});

// GET /api/hotels/:idOrSlug — detail + reviews
router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
    const hotel = isObjectId
      ? await Hotel.findById(idOrSlug).lean()
      : await Hotel.findOne({ slug: idOrSlug.toLowerCase() }).lean();

    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    const reviews = await Review.find({ hotel: hotel._id }).sort({ createdAt: -1 }).lean();
    return res.json({ hotel, reviews });
  } catch (err) {
    console.error('Hotel detail error:', err);
    return res.status(500).json({ error: 'Failed to load hotel details' });
  }
});

// POST /api/hotels/:id/reviews — add a guest review
router.post('/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { userName, rating, stayType, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid hotel ID' });
    }
    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    if (!userName || !comment || !rating) {
      return res.status(400).json({ error: 'Name, rating, and comment are required' });
    }

    const review = await Review.create({
      hotel: hotel._id,
      userName: String(userName).trim(),
      rating: Math.min(5, Math.max(1, Number(rating))),
      stayType: stayType || 'Family',
      comment: String(comment).trim(),
    });

    await recalculateHotelRating(hotel._id);
    const updatedHotel = await Hotel.findById(hotel._id).select('rating reviewCount').lean();

    return res.status(201).json({
      review,
      rating: updatedHotel.rating,
      reviewCount: updatedHotel.reviewCount,
    });
  } catch (err) {
    console.error('Create review error:', err);
    return res.status(500).json({ error: 'Failed to submit review' });
  }
});

// POST /api/hotels — Admin create hotel
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.name || !payload.region || !payload.category || !payload.address || !payload.description) {
      return res.status(400).json({ error: 'Missing required hotel fields' });
    }
    payload.slug = payload.slug ? slugify(payload.slug) : `${slugify(payload.name)}-${Date.now().toString().slice(-4)}`;
    payload.pricePerNight = Number(payload.pricePerNight) || 1800;

    if (!payload.coordinates || !payload.coordinates.lat || !payload.coordinates.lng) {
      payload.coordinates = { lat: 23.2324, lng: 87.0784 };
    }
    if (!payload.rooms || payload.rooms.length === 0) {
      payload.rooms = [
        {
          type: 'Deluxe Room',
          pricePerNight: payload.pricePerNight,
          maxGuests: 2,
          sizeSqFt: 260,
          bedType: 'Queen Bed',
          amenities: ['AC', 'Free Wi-Fi', 'Breakfast Included'],
          availableRooms: 6,
        },
      ];
    }
    if (!payload.images || payload.images.length === 0) {
      payload.images = ['/images/region-bankura-town.png', '/images/room-deluxe.png'];
    }

    const hotel = await Hotel.create(payload);
    return res.status(201).json(hotel);
  } catch (err) {
    console.error('Create hotel error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A hotel with this slug already exists' });
    }
    return res.status(500).json({ error: 'Failed to create hotel' });
  }
});

// PUT /api/hotels/:id — Admin update hotel
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid hotel ID' });
    }
    const hotel = await Hotel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    return res.json(hotel);
  } catch (err) {
    console.error('Update hotel error:', err);
    return res.status(500).json({ error: 'Failed to update hotel' });
  }
});

// DELETE /api/hotels/:id — Admin delete hotel
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid hotel ID' });
    }
    const hotel = await Hotel.findByIdAndDelete(id);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    await Review.deleteMany({ hotel: id });
    return res.json({ message: 'Hotel deleted', id });
  } catch (err) {
    console.error('Delete hotel error:', err);
    return res.status(500).json({ error: 'Failed to delete hotel' });
  }
});

export default router;
