import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Map as MapIcon,
  X,
  RotateCcw,
} from 'lucide-react';
import { api, formatINR, REGIONS_META, CATEGORIES, AMENITIES_FILTER } from '../lib/api';
import HotelCard from '../components/HotelCard';
import HotelMap from '../components/HotelMap';

export default function HotelsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid | list | map
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [region, setRegion] = useState(searchParams.get('region') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 10000);
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');

  // Sync URL query params into state when navigating via Navbar/Region links
  useEffect(() => {
    setRegion(searchParams.get('region') || 'All');
    if (searchParams.get('search') !== null) setSearch(searchParams.get('search') || '');
    if (searchParams.get('category') !== null) setCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getHotels({
          search,
          region,
          category,
          maxPrice: maxPrice < 10000 ? maxPrice : undefined,
          minRating,
          amenity: selectedAmenities.join(','),
          sort,
          limit: 60,
        })
        .then((res) => {
          setHotels(res.hotels || []);
          setTotal(res.total || 0);
        })
        .catch((err) => console.error('Fetch hotels error:', err))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(timer);
  }, [search, region, category, maxPrice, minRating, selectedAmenities, sort]);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setSearch('');
    setRegion('All');
    setCategory('All');
    setMaxPrice(10000);
    setMinRating('');
    setSelectedAmenities([]);
    setSort('featured');
    setSearchParams({});
  };

  const handleRegionChange = (val) => {
    setRegion(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('region');
    else next.set('region', val);
    setSearchParams(next);
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold text-[#1F1A17]">Filters</h3>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#A9472B] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Region */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#6E635B] mb-2.5">
          Bankura Region
        </div>
        <div className="space-y-1.5">
          {['All', ...REGIONS_META.map((r) => r.name)].map((r) => (
            <button
              key={r}
              onClick={() => handleRegionChange(r)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                region === r
                  ? 'bg-[#1E3A2F] text-[#FAF6F0]'
                  : 'text-[#4E453E] hover:bg-[#EFE6D8]'
              }`}
            >
              {r === 'All' ? 'All Bankura Regions' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#6E635B] mb-2.5">
          Property Type
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFD3C3] text-sm font-medium focus:outline-none focus:border-[#A9472B]"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Property Types' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6E635B] mb-2">
          <span>Max Tariff / Night</span>
          <span className="text-[#A9472B] font-bold">
            {maxPrice >= 10000 ? 'Any' : formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min="1000"
          max="10000"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#A9472B] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#6E635B] mt-1">
          <span>₹1,000</span>
          <span>₹5,000</span>
          <span>₹10,000+</span>
        </div>
      </div>

      {/* Rating */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#6E635B] mb-2.5">
          Guest Rating
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Any', val: '' },
            { label: '3.5+', val: '3.5' },
            { label: '4.0+', val: '4.0' },
            { label: '4.5+', val: '4.5' },
          ].map((opt) => (
            <button
              key={opt.label}
              onClick={() => setMinRating(opt.val)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                minRating === opt.val
                  ? 'bg-[#A9472B] text-white border-[#A9472B]'
                  : 'bg-[#FAF6F0] text-[#4E453E] border-[#DFD3C3] hover:border-[#A9472B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#6E635B] mb-2.5">
          Amenities
        </div>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_FILTER.map((amenity) => {
            const active = selectedAmenities.includes(amenity);
            return (
              <button
                key={amenity}
                onClick={() => toggleAmenity(amenity)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E3A2F] text-[#FAF6F0] border-[#1E3A2F]'
                    : 'bg-white text-[#4E453E] border-[#DFD3C3] hover:border-[#1E3A2F]'
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-1.5">
            Bankura District • West Bengal
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A17]">
            {region === 'All' ? 'All Hotels & Resorts in Bankura' : `Stays in ${region}`}
          </h1>
          <p className="text-sm text-[#6E635B] mt-1">
            Showing <strong className="text-[#1F1A17]">{total}</strong> verified{' '}
            {total === 1 ? 'property' : 'properties'} loaded live from MongoDB
          </p>
        </div>

        {/* Search + View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6E635B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or road..."
              className="w-full pl-10 pr-8 py-2.5 rounded-full bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E635B] hover:text-[#1F1A17] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-full bg-white border border-[#DFD3C3] text-sm font-medium focus:outline-none focus:border-[#A9472B] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
            <option value="name_asc">Name: A–Z</option>
          </select>

          <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#DFD3C3]">
            {[
              { id: 'grid', icon: LayoutGrid, label: 'Grid' },
              { id: 'list', icon: List, label: 'List' },
              { id: 'map', icon: MapIcon, label: 'Map' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id)}
                title={`${m.label} view`}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  viewMode === m.id
                    ? 'bg-[#1E3A2F] text-[#FAF6F0]'
                    : 'text-[#6E635B] hover:text-[#1F1A17]'
                }`}
              >
                <m.icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <button
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#A9472B] text-white text-sm font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 bg-white rounded-3xl p-6 border border-[#E7DCCB] shadow-sm">
            {FilterPanel}
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-88 rounded-2xl bg-[#E7DCCB]/60 animate-pulse" />
              ))}
            </div>
          ) : hotels.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E7DCCB] p-14 text-center">
              <h3 className="font-display text-3xl font-bold text-[#1F1A17]">
                No hotels match your filters
              </h3>
              <p className="text-sm text-[#6E635B] mt-2">
                Try adjusting your price range, region, or amenities to see more Bankura stays.
              </p>
              <button
                onClick={resetFilters}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] cursor-pointer"
              >
                Show All Bankura Hotels
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <div className="space-y-4">
              <HotelMap hotels={hotels} height="580px" />
              <p className="text-xs text-[#6E635B]">
                Click any terracotta price pin to preview the hotel and jump straight to room
                selection & booking.
              </p>
            </div>
          ) : viewMode === 'list' ? (
            <div className="space-y-5">
              {hotels.map((hotel) => (
                <HotelCard key={hotel._id} hotel={hotel} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {hotels.map((hotel) => (
                <HotelCard key={hotel._id} hotel={hotel} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[90] bg-black/50 lg:hidden flex justify-end">
          <div className="w-80 max-w-full bg-[#FAF6F0] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setFiltersOpen(false)}
                className="p-2 rounded-full hover:bg-[#EFE6D8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              onClick={() => setFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-[#A9472B] text-white font-semibold text-sm"
            >
              View {total} Hotels
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
