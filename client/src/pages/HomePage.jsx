import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  ArrowRight,
  Star,
  Landmark,
  Trees,
  Waves,
  Mountain,
  ShieldCheck,
  Sparkles,
  Building2,
} from 'lucide-react';
import { api, formatINR, REGIONS_META } from '../lib/api';
import HotelCard from '../components/HotelCard';

export default function HomePage({ onOpenListHotel }) {
  const navigate = useNavigate();
  const [featuredHotels, setFeaturedHotels] = useState([]);
  const [regionStats, setRegionStats] = useState({});
  const [stats, setStats] = useState({
    totalHotels: 22,
    totalRegions: 5,
    avgRating: 4.3,
    minPrice: 950,
  });
  const [searchForm, setSearchForm] = useState({
    search: '',
    region: 'All',
    guests: '2',
    checkIn: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getHotels({ featured: 'true', limit: 6 }), api.getRegions(), api.publicStats()])
      .then(([hotelsRes, regionsRes, pubStats]) => {
        setFeaturedHotels(hotelsRes.hotels || []);
        const map = {};
        (regionsRes || []).forEach((r) => {
          map[r.region] = r;
        });
        setRegionStats(map);
        if (pubStats) setStats(pubStats);
      })
      .catch((err) => console.error('Home load error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.search.trim()) params.set('search', searchForm.search.trim());
    if (searchForm.region !== 'All') params.set('region', searchForm.region);
    if (searchForm.guests) params.set('guests', searchForm.guests);
    if (searchForm.checkIn) params.set('checkIn', searchForm.checkIn);
    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative min-h-[620px] lg:min-h-[680px] flex items-center overflow-hidden">
        <img
          src="/images/hero-bankura.jpg"
          alt="Heritage terracotta resort overlooking reservoir and hills in Bankura, West Bengal"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A130F]/82 via-[#1A130F]/55 to-[#1A130F]/25" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF6F0]/15 backdrop-blur-md border border-[#FAF6F0]/25 text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.16em] mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#E8B86B]" />
              Complete Bankura District Directory • West Bengal
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-[#FAF6F0] leading-[1.03] tracking-tight">
              Every Stay Across <span className="italic text-[#F3C88B]">Bankura</span>, in One Place.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#F4EAE0]/90 leading-relaxed max-w-xl">
              From Bishnupur’s terracotta heritage lodges and WBTDCL retreats to Joypur’s Sal forest
              resorts, Mukutmanipur lake views, and Susunia foothill escapes.
            </p>
          </div>

          {/* Floating Search Card */}
          <form
            onSubmit={handleSearch}
            className="mt-10 bg-[#FAF6F0] rounded-3xl p-3 sm:p-4 shadow-2xl border border-[#E7DCCB] max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-4 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-[#E8DEC9]">
              <Search className="w-5 h-5 text-[#A9472B] shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E635B]">
                  Search Hotel or Area
                </label>
                <input
                  type="text"
                  value={searchForm.search}
                  onChange={(e) => setSearchForm({ ...searchForm, search: e.target.value })}
                  placeholder="Sonar Bangla, Peerless, WBTDCL..."
                  className="w-full text-sm font-medium text-[#1F1A17] placeholder-[#9B8F85] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-[#E8DEC9]">
              <MapPin className="w-5 h-5 text-[#A9472B] shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E635B]">
                  Region
                </label>
                <select
                  value={searchForm.region}
                  onChange={(e) => setSearchForm({ ...searchForm, region: e.target.value })}
                  className="w-full text-sm font-medium text-[#1F1A17] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="All">All Bankura Regions</option>
                  {REGIONS_META.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-3 grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-white border border-[#E8DEC9]">
                <Calendar className="w-4 h-4 text-[#A9472B] shrink-0" />
                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E635B]">
                    Check-in
                  </label>
                  <input
                    type="date"
                    value={searchForm.checkIn}
                    onChange={(e) => setSearchForm({ ...searchForm, checkIn: e.target.value })}
                    className="w-full text-xs font-medium text-[#1F1A17] bg-transparent focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-white border border-[#E8DEC9]">
                <Users className="w-4 h-4 text-[#A9472B] shrink-0" />
                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E635B]">
                    Guests
                  </label>
                  <select
                    value={searchForm.guests}
                    onChange={(e) => setSearchForm({ ...searchForm, guests: e.target.value })}
                    className="w-full text-xs font-medium text-[#1F1A17] bg-transparent focus:outline-none"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4+ Guests</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="md:col-span-2 flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#A9472B] text-[#FAF6F0] font-semibold text-sm hover:bg-[#87361F] transition-colors shadow-md cursor-pointer"
            >
              Explore
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Trust Quick Strip */}
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#F4EAE0]/90">
            <span className="inline-flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#F3C88B]" />
              <strong>{stats.totalHotels}</strong> Verified Properties in MongoDB
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F3C88B]" />
              <strong>{stats.totalRegions}</strong> Heritage & Nature Zones
            </span>
            <span className="inline-flex items-center gap-2">
              <Star className="w-4 h-4 fill-[#F3C88B] text-[#F3C88B]" />
              <strong>{stats.avgRating}</strong> Avg Guest Rating
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F3C88B]" />
              Tariffs from <strong>{formatINR(stats.minPrice)}</strong>/night
            </span>
          </div>
        </div>
      </section>

      {/* EXPLORE BY REGION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-2">
              Five Distinct Landscapes
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
              Explore Bankura by Region
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A2F] hover:text-[#A9472B] transition-colors"
          >
            View Complete Travel Guide <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REGIONS_META.map((region, idx) => {
            const rs = regionStats[region.name];
            return (
              <Link
                key={region.name}
                to={`/hotels?region=${encodeURIComponent(region.name)}`}
                className={`group relative rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 ${
                  idx === 0 ? 'lg:col-span-2 h-80' : 'h-80'
                }`}
              >
                <img
                  src={region.image}
                  alt={region.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16100D]/90 via-[#16100D]/30 to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#FAF6F0]/90 text-[#1F1A17] text-xs font-bold backdrop-blur-sm">
                    {rs?.count || 0} {rs?.count === 1 ? 'Stay' : 'Stays'}
                  </span>
                  {rs?.minPrice && (
                    <span className="px-3 py-1 rounded-full bg-[#1E3A2F]/85 text-[#FAF6F0] text-xs font-medium backdrop-blur-sm">
                      From {formatINR(rs.minPrice)}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-5 left-5 right-5 text-[#FAF6F0]">
                  <div className="text-xs uppercase tracking-[0.16em] text-[#F3C88B] font-semibold mb-1">
                    {region.subtitle}
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <h3 className="font-display text-3xl sm:text-4xl font-bold leading-none">
                      {region.name}
                    </h3>
                    <span className="w-10 h-10 rounded-full bg-[#A9472B] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#EFE6D8]/85 line-clamp-2 max-w-lg">
                    {region.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED HOTELS */}
      <section className="bg-[#F2EBE0] border-y border-[#E6DACB] py-20 terracotta-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-2">
                Handpicked Across The District
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
                Signature Bankura Hotels & Resorts
              </h2>
            </div>
            <Link
              to="/hotels"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2B5041] transition-colors shrink-0"
            >
              Browse All {stats.totalHotels} Hotels <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 rounded-2xl bg-[#E7DCCB]/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredHotels.map((hotel) => (
                <HotelCard key={hotel._id} hotel={hotel} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BANKURA EXPERIENCE PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-2">
            Why Visit Bankura
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
            Crafted Around Heritage, Nature & Warmth
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Landmark,
              title: 'Terracotta Temples',
              desc: 'Wake up minutes from Bishnupur’s 17th-century Rasmancha, Jor Bangla & Baluchari weavers.',
              accent: 'bg-[#A9472B]/10 text-[#A9472B]',
            },
            {
              icon: Waves,
              title: 'Kangsabati Waters',
              desc: 'Panoramic sunsets and wooden boat rides across Mukutmanipur’s vast earthen dam reservoir.',
              accent: 'bg-[#1E3A2F]/10 text-[#1E3A2F]',
            },
            {
              icon: Trees,
              title: 'Joypur Sal Forest',
              desc: 'Laterite jungle trails, eco-cottages, organic Bengali feasts, and evening Baul melodies.',
              accent: 'bg-[#2B5041]/10 text-[#2B5041]',
            },
            {
              icon: Mountain,
              title: 'Susunia & Biharinath',
              desc: 'Trek ancient rock-inscribed slopes, drink from natural springs, and watch misty dawns.',
              accent: 'bg-[#B88A44]/15 text-[#8A652A]',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-6 border border-[#E7DCCB] hover:shadow-lg transition-shadow"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${item.accent}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1F1A17] mb-2">{item.title}</h3>
              <p className="text-sm text-[#6E635B] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PARTNER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative rounded-3xl overflow-hidden bg-[#1E3A2F] text-[#FAF6F0] px-8 py-12 sm:px-14 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8B86B] mb-2">
              For Hoteliers & Homestay Hosts
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
              Run a Hotel, Lodge, or Eco-Resort in Bankura?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D6E3DC]/90 leading-relaxed">
              Showcase your property alongside Bankura’s most trusted stays—from Sonamukhi and
              Khatra to Bishnupur, Joypur, and Mukutmanipur. Reach travellers directly with zero
              middleman clutter.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={onOpenListHotel}
              className="px-6 py-3.5 rounded-full bg-[#A9472B] text-white font-semibold text-sm hover:bg-[#87361F] transition-colors cursor-pointer"
            >
              List Your Property Free
            </button>
            <Link
              to="/admin"
              className="px-6 py-3.5 rounded-full border border-[#FAF6F0]/35 text-[#FAF6F0] font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Open Partner Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
