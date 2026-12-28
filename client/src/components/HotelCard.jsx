import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, BadgeCheck, Landmark, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../lib/api';

export default function HotelCard({ hotel, layout = 'grid' }) {
  const image = hotel.images?.[0] || '/images/region-bankura-town.jpg';

  if (layout === 'list') {
    return (
      <Link
        to={`/hotels/${hotel.slug}`}
        className="group flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden border border-[#E7DCCB] hover:border-[#A9472B]/50 hover:shadow-xl transition-all duration-300"
      >
        <div className="relative sm:w-72 h-56 sm:h-auto shrink-0 overflow-hidden bg-[#EFE6D8]">
          <img
            src={image}
            alt={hotel.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1F1A17]/80 text-[#FAF6F0] backdrop-blur-sm">
              {hotel.category}
            </span>
            {hotel.isGovtProperty && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1E3A2F] text-[#FAF6F0] inline-flex items-center gap-1">
                <Landmark className="w-3 h-3" /> WBTDCL / Govt
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#A9472B] mb-1">
                  {hotel.region} {hotel.subArea ? `• ${hotel.subArea}` : ''}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#A9472B] transition-colors flex items-center gap-1.5">
                  {hotel.name}
                  {hotel.verified && <BadgeCheck className="w-4 h-4 text-[#1E3A2F] shrink-0" />}
                </h3>
              </div>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#E6DACB] shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#B88A44] text-[#B88A44]" />
                <span className="text-sm font-bold text-[#1F1A17]">{Number(hotel.rating).toFixed(1)}</span>
                <span className="text-xs text-[#6E635B]">({hotel.reviewCount || 0})</span>
              </div>
            </div>

            <p className="mt-2 text-sm text-[#6E635B] line-clamp-2 leading-relaxed">
              {hotel.shortTagline || hotel.description}
            </p>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#6E635B]">
              <MapPin className="w-3.5 h-3.5 text-[#A9472B] shrink-0" />
              <span className="truncate">{hotel.address}</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(hotel.amenities || []).slice(0, 5).map((amenity) => (
                <span
                  key={amenity}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F5EFE6] text-[#4E453E]"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-between pt-3 border-t border-[#F0E7DA]">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#6E635B]">Starting from</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#1F1A17]">
                  {formatINR(hotel.pricePerNight)}
                </span>
                <span className="text-xs text-[#6E635B]">/ night + GST</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#A9472B] group-hover:translate-x-0.5 transition-transform">
              View Rooms <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/hotels/${hotel.slug}`}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E7DCCB] hover:border-[#A9472B]/50 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className="relative h-56 overflow-hidden bg-[#EFE6D8]">
        <img
          src={image}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1F1A17]/80 text-[#FAF6F0] backdrop-blur-sm">
            {hotel.category}
          </span>
          {hotel.isGovtProperty && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1E3A2F] text-[#FAF6F0]">
              Govt / WBTDCL
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6F0]/95 backdrop-blur-sm shadow-sm">
          <Star className="w-3.5 h-3.5 fill-[#B88A44] text-[#B88A44]" />
          <span className="text-xs font-bold text-[#1F1A17]">{Number(hotel.rating).toFixed(1)}</span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[#FAF6F0]">
          <span className="text-xs font-medium inline-flex items-center gap-1 drop-shadow">
            <MapPin className="w-3.5 h-3.5" />
            {hotel.region}
          </span>
          {hotel.distanceFromStation && (
            <span className="text-[11px] bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
              {hotel.distanceFromStation} from stn
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-display text-[22px] font-bold leading-snug text-[#1F1A17] group-hover:text-[#A9472B] transition-colors flex items-center gap-1.5">
            <span className="line-clamp-1">{hotel.name}</span>
            {hotel.verified && <BadgeCheck className="w-4 h-4 text-[#1E3A2F] shrink-0" />}
          </h3>
          <p className="mt-1.5 text-sm text-[#6E635B] line-clamp-2 leading-relaxed">
            {hotel.shortTagline || hotel.description}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(hotel.amenities || []).slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#4E453E]"
              >
                {amenity}
              </span>
            ))}
            {hotel.amenities?.length > 3 && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#6E635B]">
                +{hotel.amenities.length - 3}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#F0E7DA] flex items-end justify-between">
          <div>
            <span className="text-xl font-bold text-[#1F1A17]">
              {formatINR(hotel.pricePerNight)}
            </span>
            <span className="text-xs text-[#6E635B]"> / night</span>
          </div>
          <span className="text-xs font-semibold text-[#A9472B] inline-flex items-center gap-1">
            Book Now <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
