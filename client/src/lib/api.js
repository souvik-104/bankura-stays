import { handleLocalFallback } from './localDemoApi';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
let useStaticFallback = false;

export function getStoredToken() {
  return localStorage.getItem('bankura_stays_token') || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('bankura_stays_token', token);
  } else {
    localStorage.removeItem('bankura_stays_token');
  }
}

async function request(path, options = {}) {
  if (useStaticFallback) {
    return handleLocalFallback(path, options);
  }

  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Static host (e.g. Netlify without external API backend configured yet)
      useStaticFallback = true;
      return handleLocalFallback(path, options);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err.name === 'TypeError' || /Failed to fetch/i.test(err.message)) {
      useStaticFallback = true;
      return handleLocalFallback(path, options);
    }
    throw err;
  }
}

export const api = {
  health: () => request('/health'),
  publicStats: () => request('/stats/public'),
  adminStats: () => request('/stats'),

  // Hotels
  getHotels: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        query.set(k, v);
      }
    });
    const qs = query.toString();
    return request(`/hotels${qs ? `?${qs}` : ''}`);
  },
  getRegions: () => request('/hotels/regions'),
  getHotel: (idOrSlug) => request(`/hotels/${encodeURIComponent(idOrSlug)}`),
  createHotel: (payload) => request('/hotels', { method: 'POST', body: JSON.stringify(payload) }),
  updateHotel: (id, payload) =>
    request(`/hotels/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHotel: (id) => request(`/hotels/${id}`, { method: 'DELETE' }),
  addReview: (hotelId, payload) =>
    request(`/hotels/${hotelId}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),

  // Bookings
  getBookings: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, v);
    });
    const qs = query.toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  createBooking: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  cancelBooking: (id, email) =>
    request(`/bookings/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ email }) }),
  updateBookingStatus: (id, status) =>
    request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: () => request('/auth/me'),

  // Inquiries
  createInquiry: (payload) =>
    request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  getInquiries: () => request('/inquiries'),
  markInquiryReviewed: (id) =>
    request(`/inquiries/${id}/reviewed`, { method: 'PATCH' }),
};

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const REGIONS_META = [
  {
    name: 'Bishnupur',
    subtitle: 'Terracotta Temples & Baluchari Silk',
    description:
      'Explore the 17th-century Malla capital home to Rasmancha, Jor Bangla, classical music heritage, and iconic handloom weavers.',
    image: '/images/region-bishnupur.jpg',
    distance: '34 km from Bankura Town',
    bestTime: 'Oct – Mar',
    highlights: ['Rasmancha', 'Jor Bangla Temple', 'Dalmadal Cannon', 'Baluchari Weavers'],
  },
  {
    name: 'Mukutmanipur',
    subtitle: 'Kangsabati Dam & Hillock Views',
    description:
      'India’s second-largest earthen dam where the Kangsabati and Kumari rivers meet—famous for glowing sunsets and wooden boat rides.',
    image: '/images/region-mukutmanipur.jpg',
    distance: '54 km from Bankura Town',
    bestTime: 'Sep – Feb',
    highlights: ['Kangsabati Dam', 'Musafirana Viewpoint', 'Deer Park Island', 'Boating'],
  },
  {
    name: 'Joypur Forest',
    subtitle: 'Dense Sal Canopy & Eco-Resorts',
    description:
      'A serene stretch of laterite forest trails, organic farms, wildlife sightings, and tranquil cottages beside historic Piardoba.',
    image: '/images/region-joypur.jpg',
    distance: '48 km from Bankura Town',
    bestTime: 'Oct – Mar',
    highlights: ['Sal Forest Safari', 'Piardoba Airfield', 'Baul Evenings', 'Birdwatching'],
  },
  {
    name: 'Susunia & Biharinath',
    subtitle: 'Rocky Peaks, Springs & Trails',
    description:
      'Twin hill retreats ideal for trekking, rock climbing, natural mineral springs, and misty dawn views over Bankura’s tallest peak.',
    image: '/images/region-susunia.jpg',
    distance: '21–38 km from Bankura Town',
    bestTime: 'Nov – Feb',
    highlights: ['Susunia Rock Inscription', 'Biharinath Peak', 'Natural Spring', 'Trekking'],
  },
  {
    name: 'Bankura Town',
    subtitle: 'Transit Hub & Dokra Craft Gateway',
    description:
      'The district capital connecting Bankura Junction, bustling Lal Bazar, and nearby Bikna—the famed brass Dokra artisan village.',
    image: '/images/region-bankura-town.jpg',
    distance: 'District HQ',
    bestTime: 'Year-round',
    highlights: ['Bikna Dokra Village', 'Lal Bazar Market', 'Bankura Junction', 'Local Sweets'],
  },
];

export const CATEGORIES = [
  'All',
  'Luxury Resort',
  'Heritage Stay',
  'Eco-Resort',
  'Mid-Range Hotel',
  'Budget Lodge',
  'Govt Tourism Lodge',
];

export const AMENITIES_FILTER = [
  'Swimming Pool',
  'Restaurant',
  'Free Wi-Fi',
  'Parking',
  'AC',
  'Garden',
  'Lake View',
  'Mountain View',
  'Nature Trail',
];
