import { BANKURA_HOTELS } from './hotelsSeed';

const KEYS = {
  hotels: 'bnk_demo_hotels_v1',
  reviews: 'bnk_demo_reviews_v1',
  bookings: 'bnk_demo_bookings_v1',
  inquiries: 'bnk_demo_inquiries_v1',
};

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
];

function slugify(str) {
  return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function ensureInit() {
  let hotels = readJSON(KEYS.hotels, null);
  if (!hotels) {
    hotels = BANKURA_HOTELS.map((h, i) => ({
      ...h,
      _id: `h_${i + 1}`,
      reviewCount: 2,
    }));
    writeJSON(KEYS.hotels, hotels);
  }

  let reviews = readJSON(KEYS.reviews, null);
  if (!reviews) {
    reviews = [];
    hotels.forEach((h, i) => {
      const r1 = SAMPLE_REVIEWS[i % SAMPLE_REVIEWS.length];
      const r2 = SAMPLE_REVIEWS[(i + 1) % SAMPLE_REVIEWS.length];
      reviews.push(
        { _id: `r_${h._id}_1`, hotel: h._id, ...r1, createdAt: new Date(Date.now() - (i + 2) * 86400000).toISOString() },
        { _id: `r_${h._id}_2`, hotel: h._id, ...r2, rating: Math.max(3, Math.round(h.rating)), createdAt: new Date(Date.now() - (i + 5) * 86400000).toISOString() }
      );
    });
    writeJSON(KEYS.reviews, reviews);
  }

  let bookings = readJSON(KEYS.bookings, null);
  if (!bookings) {
    const sonar = hotels.find((h) => h.slug.includes('sonar-bangla-joypur')) || hotels[0];
    const peerless = hotels.find((h) => h.slug.includes('peerless-resort')) || hotels[1];
    const now = Date.now();
    bookings = [
      {
        _id: 'b_1',
        bookingRef: 'BNK-JPR101',
        hotel: sonar._id,
        hotelName: sonar.name,
        hotelRegion: sonar.region,
        hotelSlug: sonar.slug,
        hotelImage: sonar.images[0],
        roomType: sonar.rooms[0].type,
        guestName: 'Priya Dutta',
        guestEmail: 'guest@bankurastays.in',
        guestPhone: '+91 98300 12345',
        checkIn: new Date(now + 5 * 86400000).toISOString(),
        checkOut: new Date(now + 7 * 86400000).toISOString(),
        nights: 2,
        guests: 2,
        roomsCount: 1,
        pricePerNight: sonar.pricePerNight,
        subtotal: sonar.pricePerNight * 2,
        taxRate: 12,
        taxes: Math.round(sonar.pricePerNight * 2 * 0.12),
        totalAmount: Math.round(sonar.pricePerNight * 2 * 1.12),
        paymentMethod: 'UPI QR',
        transactionId: '436120987654',
        status: 'confirmed',
        createdAt: new Date(now - 86400000).toISOString(),
      },
      {
        _id: 'b_2',
        bookingRef: 'BNK-MKT204',
        hotel: peerless._id,
        hotelName: peerless.name,
        hotelRegion: peerless.region,
        hotelSlug: peerless.slug,
        hotelImage: peerless.images[0],
        roomType: peerless.rooms[1]?.type || peerless.rooms[0].type,
        guestName: 'Arindam Ghosh',
        guestEmail: 'arindam.ghosh@example.com',
        guestPhone: '+91 94340 55110',
        checkIn: new Date(now + 12 * 86400000).toISOString(),
        checkOut: new Date(now + 15 * 86400000).toISOString(),
        nights: 3,
        guests: 3,
        roomsCount: 1,
        pricePerNight: 6500,
        subtotal: 19500,
        taxRate: 12,
        taxes: 2340,
        totalAmount: 21840,
        paymentMethod: 'Pay at Hotel',
        transactionId: '',
        status: 'confirmed',
        createdAt: new Date(now - 172800000).toISOString(),
      },
    ];
    writeJSON(KEYS.bookings, bookings);
  }

  return {
    hotels,
    reviews,
    bookings,
    inquiries: readJSON(KEYS.inquiries, []),
  };
}

export function handleLocalFallback(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, qs] = path.split('?');
  const params = new URLSearchParams(qs || '');
  const state = ensureInit();

  // Health
  if (pathname === '/health') {
    return { status: 'ok', service: 'Bankura Stays', database: { engine: 'Cloud Demo Store (connect MONGODB_URI for Atlas)', mode: 'static-demo' } };
  }

  // Public stats
  if (pathname === '/stats/public') {
    const regions = new Set(state.hotels.map((h) => h.region));
    const avg = state.hotels.reduce((s, h) => s + Number(h.rating || 4), 0) / Math.max(1, state.hotels.length);
    const prices = state.hotels.map((h) => h.pricePerNight);
    return {
      totalHotels: state.hotels.length,
      totalRegions: regions.size,
      avgRating: Math.round(avg * 10) / 10,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      totalReviews: state.reviews.length,
    };
  }

  // Regions
  if (pathname === '/hotels/regions') {
    const map = {};
    state.hotels.forEach((h) => {
      if (!map[h.region]) map[h.region] = [];
      map[h.region].push(h);
    });
    return Object.entries(map).map(([region, list]) => ({
      region,
      count: list.length,
      minPrice: Math.min(...list.map((x) => x.pricePerNight)),
      maxPrice: Math.max(...list.map((x) => x.pricePerNight)),
      avgPrice: Math.round(list.reduce((s, x) => s + x.pricePerNight, 0) / list.length),
      avgRating: Math.round((list.reduce((s, x) => s + Number(x.rating), 0) / list.length) * 10) / 10,
    })).sort((a, b) => b.count - a.count);
  }

  // Hotels list
  if (pathname === '/hotels' && method === 'GET') {
    let list = [...state.hotels];
    const region = params.get('region');
    const category = params.get('category');
    const search = (params.get('search') || '').trim().toLowerCase();
    const maxPrice = params.get('maxPrice');
    const minRating = params.get('minRating');
    const amenity = params.get('amenity');
    const featured = params.get('featured');
    const sort = params.get('sort') || 'featured';
    const limit = Number(params.get('limit')) || 60;

    if (region && region !== 'All') list = list.filter((h) => h.region === region);
    if (category && category !== 'All') list = list.filter((h) => h.category === category);
    if (featured === 'true') list = list.filter((h) => h.featured);
    if (maxPrice) list = list.filter((h) => h.pricePerNight <= Number(maxPrice));
    if (minRating) list = list.filter((h) => h.rating >= Number(minRating));
    if (amenity) {
      const reqAm = amenity.split(',').filter(Boolean);
      list = list.filter((h) => reqAm.every((a) => (h.amenities || []).includes(a)));
    }
    if (search) {
      list = list.filter((h) =>
        `${h.name} ${h.region} ${h.subArea} ${h.address} ${h.category} ${h.description}`
          .toLowerCase()
          .includes(search)
      );
    }

    if (sort === 'price_asc') list.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sort === 'price_desc') list.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sort === 'rating_desc') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);

    return { hotels: list.slice(0, limit), total: list.length, page: 1, pages: 1 };
  }

  // Add review
  const revMatch = pathname.match(/^\/hotels\/([^/]+)\/reviews$/);
  if (revMatch && method === 'POST') {
    const id = revMatch[1];
    const hotel = state.hotels.find((h) => h._id === id);
    if (!hotel) throw new Error('Hotel not found');
    const review = {
      _id: `r_${Date.now()}`,
      hotel: id,
      userName: body.userName,
      rating: Number(body.rating),
      stayType: body.stayType || 'Family',
      comment: body.comment,
      createdAt: new Date().toISOString(),
    };
    const nextReviews = [review, ...state.reviews];
    writeJSON(KEYS.reviews, nextReviews);
    const hotelRevs = nextReviews.filter((r) => r.hotel === id);
    const avg = Math.round((hotelRevs.reduce((s, r) => s + r.rating, 0) / hotelRevs.length) * 10) / 10;
    const nextHotels = state.hotels.map((h) => (h._id === id ? { ...h, rating: avg, reviewCount: hotelRevs.length } : h));
    writeJSON(KEYS.hotels, nextHotels);
    return { review, rating: avg, reviewCount: hotelRevs.length };
  }

  // Single hotel
  const hotelMatch = pathname.match(/^\/hotels\/([^/]+)$/);
  if (hotelMatch) {
    const idOrSlug = decodeURIComponent(hotelMatch[1]);
    if (method === 'GET') {
      const hotel = state.hotels.find((h) => h._id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) throw new Error('Hotel not found');
      const reviews = state.reviews.filter((r) => r.hotel === hotel._id);
      return { hotel, reviews };
    }
    if (method === 'PUT') {
      const next = state.hotels.map((h) => (h._id === idOrSlug ? { ...h, ...body } : h));
      writeJSON(KEYS.hotels, next);
      return next.find((h) => h._id === idOrSlug);
    }
    if (method === 'DELETE') {
      writeJSON(KEYS.hotels, state.hotels.filter((h) => h._id !== idOrSlug));
      return { message: 'Hotel deleted', id: idOrSlug };
    }
  }

  // Create hotel
  if (pathname === '/hotels' && method === 'POST') {
    const price = Number(body.pricePerNight) || 1800;
    const created = {
      ...body,
      _id: `h_${Date.now()}`,
      slug: `${slugify(body.name)}-${Date.now().toString().slice(-4)}`,
      pricePerNight: price,
      rating: 4.2,
      reviewCount: 0,
      verified: true,
      rooms: [{ type: 'Deluxe Room', pricePerNight: price, maxGuests: 2, sizeSqFt: 260, bedType: 'Queen Bed', amenities: ['AC', 'Free Wi-Fi'], availableRooms: 5 }],
      createdAt: new Date().toISOString(),
    };
    writeJSON(KEYS.hotels, [created, ...state.hotels]);
    return created;
  }

  // Bookings
  if (pathname === '/bookings' && method === 'GET') {
    if (params.get('all') === 'true') return state.bookings;
    const ref = (params.get('ref') || '').trim().toUpperCase();
    const email = (params.get('email') || '').trim().toLowerCase();
    if (ref) return state.bookings.filter((b) => b.bookingRef === ref);
    if (email) return state.bookings.filter((b) => b.guestEmail === email);
    return state.bookings;
  }

  if (pathname === '/bookings' && method === 'POST') {
    const hotel = state.hotels.find((h) => h._id === body.hotelId);
    if (!hotel) throw new Error('Hotel not found');
    const room = (hotel.rooms || []).find((r) => r.type === body.roomType) || hotel.rooms?.[0];
    const rate = room ? room.pricePerNight : hotel.pricePerNight;
    const nights = Math.max(1, Math.round((new Date(body.checkOut) - new Date(body.checkIn)) / 86400000));
    const roomsCount = Number(body.roomsCount) || 1;
    const subtotal = rate * nights * roomsCount;
    const taxRate = rate > 7500 ? 18 : rate <= 1000 ? 0 : 12;
    const taxes = Math.round((subtotal * taxRate) / 100);
    const ref = `BNK-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
    const booking = {
      _id: `b_${Date.now()}`,
      bookingRef: ref,
      hotel: hotel._id,
      hotelName: hotel.name,
      hotelRegion: hotel.region,
      hotelSlug: hotel.slug,
      hotelImage: hotel.images?.[0] || '',
      roomType: room?.type || body.roomType || 'Standard Room',
      guestName: body.guestName,
      guestEmail: String(body.guestEmail).toLowerCase(),
      guestPhone: body.guestPhone,
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      nights,
      guests: Number(body.guests) || 2,
      roomsCount,
      pricePerNight: rate,
      subtotal,
      taxRate,
      taxes,
      totalAmount: subtotal + taxes,
      specialRequests: body.specialRequests || '',
      paymentMethod: body.paymentMethod || 'UPI QR',
      transactionId: body.transactionId || '',
      status: body.paymentMethod === 'UPI QR' && body.transactionId ? 'pending' : 'confirmed',
      createdAt: new Date().toISOString(),
    };
    writeJSON(KEYS.bookings, [booking, ...state.bookings]);
    return booking;
  }

  const cancelMatch = pathname.match(/^\/bookings\/([^/]+)\/cancel$/);
  if (cancelMatch) {
    const id = cancelMatch[1];
    const next = state.bookings.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b));
    writeJSON(KEYS.bookings, next);
    return next.find((b) => b._id === id);
  }

  const statusMatch = pathname.match(/^\/bookings\/([^/]+)\/status$/);
  if (statusMatch) {
    const id = statusMatch[1];
    const next = state.bookings.map((b) => (b._id === id ? { ...b, status: body.status } : b));
    writeJSON(KEYS.bookings, next);
    return next.find((b) => b._id === id);
  }

  // Auth (demo mode)
  if (pathname === '/auth/login') {
    const email = String(body.email || '').toLowerCase().trim();
    if (email === 'admin@bankurastays.in' && body.password === 'admin123') {
      const user = { id: 'u_admin', name: 'Bankura Stays Admin', email, role: 'admin' };
      localStorage.setItem('bnk_demo_user', JSON.stringify(user));
      return { token: 'demo-admin-token', user };
    }
    const user = { id: 'u_guest', name: email === 'guest@bankurastays.in' ? 'Priya Dutta' : email.split('@')[0], email, role: 'user' };
    localStorage.setItem('bnk_demo_user', JSON.stringify(user));
    return { token: 'demo-guest-token', user };
  }
  if (pathname === '/auth/register') {
    const user = { id: `u_${Date.now()}`, name: body.name, email: body.email, role: 'user' };
    localStorage.setItem('bnk_demo_user', JSON.stringify(user));
    return { token: 'demo-guest-token', user };
  }
  if (pathname === '/auth/me') {
    const raw = localStorage.getItem('bnk_demo_user');
    if (!raw) throw new Error('Not signed in');
    return { user: JSON.parse(raw) };
  }

  // Inquiries
  if (pathname === '/inquiries' && method === 'POST') {
    const inq = { _id: `i_${Date.now()}`, ...body, status: 'new', createdAt: new Date().toISOString() };
    writeJSON(KEYS.inquiries, [inq, ...state.inquiries]);
    return inq;
  }
  if (pathname === '/inquiries' && method === 'GET') {
    return state.inquiries;
  }
  const inqMatch = pathname.match(/^\/inquiries\/([^/]+)\/reviewed$/);
  if (inqMatch) {
    const next = state.inquiries.map((i) => (i._id === inqMatch[1] ? { ...i, status: 'reviewed' } : i));
    writeJSON(KEYS.inquiries, next);
    return next.find((i) => i._id === inqMatch[1]);
  }

  // Admin stats
  if (pathname === '/stats') {
    const byRegionMap = {};
    const byCatMap = {};
    state.hotels.forEach((h) => {
      if (!byRegionMap[h.region]) byRegionMap[h.region] = [];
      byRegionMap[h.region].push(h);
      byCatMap[h.category] = (byCatMap[h.category] || 0) + 1;
    });
    const confirmed = state.bookings.filter((b) => b.status === 'confirmed');
    return {
      totalHotels: state.hotels.length,
      totalBookings: state.bookings.length,
      confirmedBookings: confirmed.length,
      totalRevenue: confirmed.reduce((s, b) => s + (b.totalAmount || 0), 0),
      totalNightsBooked: confirmed.reduce((s, b) => s + (b.nights || 0), 0),
      openInquiries: state.inquiries.filter((i) => i.status === 'new').length,
      byRegion: Object.entries(byRegionMap).map(([region, list]) => ({
        region,
        count: list.length,
        avgPrice: Math.round(list.reduce((s, x) => s + x.pricePerNight, 0) / list.length),
      })).sort((a, b) => b.count - a.count),
      byCategory: Object.entries(byCatMap).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count),
    };
  }

  throw new Error(`Endpoint not available: ${pathname}`);
}
