import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import Hotel from './models/Hotel.js';
import Review, { recalculateHotelRating } from './models/Review.js';
import User from './models/User.js';
import Booking from './models/Booking.js';
import { BANKURA_HOTELS } from './data/hotelsData.js';

dotenv.config();

const SAMPLE_REVIEWS = [
  {
    userName: 'Ananya Chatterjee',
    rating: 5,
    stayType: 'Family',
    comment: 'Truly peaceful Bankura hospitality. The terracotta-inspired campus, clean rooms, and Bengali lunch thali made our winter weekend unforgettable.',
  },
  {
    userName: 'Soumya Banerjee',
    rating: 4,
    stayType: 'Couple',
    comment: 'Very convenient location for sightseeing and super polite staff. Morning tea overlooking the greenery was the highlight of our trip.',
  },
  {
    userName: 'Debashish Mukherjee',
    rating: 5,
    stayType: 'Friends',
    comment: 'Spotless rooms, prompt room service, and fair pricing. Easily one of the finest stays in the district—would book again on our next trip.',
  },
  {
    userName: 'Rituparna Sen',
    rating: 4,
    stayType: 'Family',
    comment: 'Ideal base for visiting the temples and local Baluchari weavers. Parking was easy and breakfast arrived fresh and hot.',
  },
];

export async function seedDatabase({ force = false } = {}) {
  const existingHotels = await Hotel.countDocuments();
  if (existingHotels > 0 && !force) {
    console.log(`Database already has ${existingHotels} hotels. Skipping auto-seed.`);
    return;
  }

  if (force) {
    await Promise.all([
      Hotel.deleteMany({}),
      Review.deleteMany({}),
    ]);
  }

  const insertedHotels = await Hotel.insertMany(BANKURA_HOTELS);
  console.log(`Seeded ${insertedHotels.length} real Bankura district hotels.`);

  // Seed authentic reviews for every hotel and recalculate rating
  const reviewsToInsert = [];
  for (let i = 0; i < insertedHotels.length; i++) {
    const hotel = insertedHotels[i];
    const r1 = SAMPLE_REVIEWS[i % SAMPLE_REVIEWS.length];
    const r2 = SAMPLE_REVIEWS[(i + 1) % SAMPLE_REVIEWS.length];
    reviewsToInsert.push(
      {
        hotel: hotel._id,
        userName: r1.userName,
        rating: hotel.featured ? 5 : r1.rating,
        stayType: r1.stayType,
        comment: r1.comment,
      },
      {
        hotel: hotel._id,
        userName: r2.userName,
        rating: Math.max(3, Math.round(hotel.rating)),
        stayType: r2.stayType,
        comment: r2.comment,
      }
    );
  }
  await Review.insertMany(reviewsToInsert);
  for (const hotel of insertedHotels) {
    await recalculateHotelRating(hotel._id);
  }

  // Ensure default demo admin & guest users exist
  const adminEmail = 'admin@bankurastays.in';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'Bankura Stays Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });
    console.log('Created demo admin account: admin@bankurastays.in / admin123');
  }

  const guestEmail = 'guest@bankurastays.in';
  let guestUser = await User.findOne({ email: guestEmail });
  if (!guestUser) {
    const passwordHash = await bcrypt.hash('guest123', 10);
    guestUser = await User.create({
      name: 'Priya Dutta',
      email: guestEmail,
      passwordHash,
      role: 'user',
    });
  }

  // Seed 2 realistic sample bookings so the dashboard feels alive right away
  const existingBookings = await Booking.countDocuments();
  if (existingBookings === 0) {
    const sonarJoypur = insertedHotels.find((h) => h.slug.includes('sonar-bangla-joypur'));
    const peerless = insertedHotels.find((h) => h.slug.includes('peerless-resort'));
    const today = new Date();
    const in5 = new Date(today.getTime() + 5 * 86400000);
    const in7 = new Date(today.getTime() + 7 * 86400000);
    const in12 = new Date(today.getTime() + 12 * 86400000);
    const in15 = new Date(today.getTime() + 15 * 86400000);

    const sampleBookings = [];
    if (sonarJoypur) {
      const subtotal = 5600 * 2;
      const taxes = Math.round(subtotal * 0.12);
      sampleBookings.push({
        bookingRef: 'BNK-JPR101',
        hotel: sonarJoypur._id,
        hotelName: sonarJoypur.name,
        hotelRegion: sonarJoypur.region,
        hotelSlug: sonarJoypur.slug,
        hotelImage: sonarJoypur.images[0],
        roomType: sonarJoypur.rooms[0].type,
        user: guestUser._id,
        guestName: 'Priya Dutta',
        guestEmail: 'guest@bankurastays.in',
        guestPhone: '+91 98300 12345',
        checkIn: in5,
        checkOut: in7,
        nights: 2,
        guests: 2,
        roomsCount: 1,
        pricePerNight: 5600,
        subtotal,
        taxRate: 12,
        taxes,
        totalAmount: subtotal + taxes,
        specialRequests: 'Early morning nature walk request',
        paymentMethod: 'Pay at Hotel',
        status: 'confirmed',
      });
    }
    if (peerless) {
      const subtotal = 6500 * 3;
      const taxes = Math.round(subtotal * 0.12);
      sampleBookings.push({
        bookingRef: 'BNK-MKT204',
        hotel: peerless._id,
        hotelName: peerless.name,
        hotelRegion: peerless.region,
        hotelSlug: peerless.slug,
        hotelImage: peerless.images[0],
        roomType: peerless.rooms[1]?.type || peerless.rooms[0].type,
        user: null,
        guestName: 'Arindam Ghosh',
        guestEmail: 'arindam.ghosh@example.com',
        guestPhone: '+91 94340 55110',
        checkIn: in12,
        checkOut: in15,
        nights: 3,
        guests: 3,
        roomsCount: 1,
        pricePerNight: 6500,
        subtotal,
        taxRate: 12,
        taxes,
        totalAmount: subtotal + taxes,
        specialRequests: 'Upper floor lake-facing room if available',
        paymentMethod: 'UPI (Demo)',
        status: 'confirmed',
      });
    }
    if (sampleBookings.length) {
      await Booking.insertMany(sampleBookings);
    }
  }
}

// Run directly when executed as CLI script
const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase({ force: true });
      console.log('Seed complete.');
    } catch (err) {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}
