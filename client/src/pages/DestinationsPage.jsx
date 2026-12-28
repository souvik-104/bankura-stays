import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowRight, Compass } from 'lucide-react';
import { api, formatINR, REGIONS_META } from '../lib/api';

export default function DestinationsPage() {
  const [regionStats, setRegionStats] = useState({});

  useEffect(() => {
    api
      .getRegions()
      .then((res) => {
        const map = {};
        (res || []).forEach((r) => {
          map[r.region] = r;
        });
        setRegionStats(map);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mb-12">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A9472B] mb-2">
          Travel Guide • Bankura District
        </div>
        <h1 className="font-display text-5xl sm:text-6xl font-bold text-[#1F1A17] leading-tight">
          Five Worlds Inside One Bengal District
        </h1>
        <p className="mt-4 text-base text-[#6E635B] leading-relaxed">
          From centuries-old red terracotta temples in Bishnupur to silent Sal corridors in Joypur
          and sweeping lake views in Mukutmanipur, pick the base that matches your journey.
        </p>
      </div>

      <div className="space-y-12">
        {REGIONS_META.map((region, idx) => {
          const rs = regionStats[region.name];
          const reversed = idx % 2 === 1;
          return (
            <div
              key={region.name}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl overflow-hidden border border-[#E7DCCB] shadow-sm hover:shadow-lg transition-shadow"
            >
              <div
                className={`lg:col-span-6 h-80 lg:h-[400px] overflow-hidden ${
                  reversed ? 'lg:order-2' : ''
                }`}
              >
                <img
                  src={region.image}
                  alt={region.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className={`lg:col-span-6 p-8 sm:p-10 ${reversed ? 'lg:order-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="px-3 py-1 rounded-full bg-[#A9472B]/10 text-[#A9472B] text-xs font-bold uppercase tracking-wider">
                    {rs?.count || 0} Hotels Listed
                  </span>
                  {rs?.minPrice && (
                    <span className="text-xs font-semibold text-[#1E3A2F]">
                      Tariffs {formatINR(rs.minPrice)} – {formatINR(rs.maxPrice)}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-4xl font-bold text-[#1F1A17]">{region.name}</h2>
                <div className="text-sm font-medium text-[#A9472B] mt-1">{region.subtitle}</div>
                <p className="mt-4 text-sm sm:text-base text-[#6E635B] leading-relaxed">
                  {region.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[#4E453E]">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#A9472B]" />
                    <span>{region.distance}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#A9472B]" />
                    <span>Best time: {region.bestTime}</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {region.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#E6DACB] text-xs font-medium text-[#1F1A17]"
                    >
                      <MapPin className="w-3 h-3 text-[#A9472B]" />
                      {h}
                    </span>
                  ))}
                </div>

                <div className="mt-7">
                  <Link
                    to={`/hotels?region=${encodeURIComponent(region.name)}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E3A2F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2B5041] transition-colors"
                  >
                    View Stays in {region.name} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
