import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, Phone, Mail, Database } from 'lucide-react';
import { REGIONS_META } from '../lib/api';

export default function Footer({ onOpenListHotel }) {
  return (
    <footer className="bg-[#182B23] text-[#EFE6D8] border-t border-[#274136]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#A9472B] flex items-center justify-center text-[#FAF6F0]">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#FAF6F0]">Bankura Stays</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#B88A44]">
                  Terracotta & Forest Hospitality
                </div>
              </div>
            </div>
            <p className="text-sm text-[#D6CBB8]/85 leading-relaxed mb-5">
              A curated MERN-stack directory and live reservation platform covering hotels,
              heritage lodges, WBTDCL tourism properties, and forest eco-resorts across Bankura
              District, West Bengal, India.
            </p>
            <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-[#243E33] border border-[#325445] text-[#C8E0D4]">
              <Database className="w-3.5 h-3.5 text-[#B88A44]" />
              Powered by MongoDB • Express • React • Node
            </div>
          </div>

          {/* Regions */}
          <div>
            <h4 className="font-display text-xl font-semibold text-[#FAF6F0] mb-4">
              Explore by Region
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D6CBB8]">
              {REGIONS_META.map((r) => (
                <li key={r.name}>
                  <Link
                    to={`/hotels?region=${encodeURIComponent(r.name)}`}
                    className="hover:text-[#FAF6F0] hover:underline underline-offset-4 transition-colors"
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-xl font-semibold text-[#FAF6F0] mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-[#D6CBB8]">
              <li>
                <Link to="/hotels" className="hover:text-[#FAF6F0] transition-colors">
                  Browse All Hotels
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#FAF6F0] transition-colors">
                  Bankura Travel Guide
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-[#FAF6F0] transition-colors">
                  Manage Your Booking
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#FAF6F0] transition-colors">
                  Partner & Admin Portal
                </Link>
              </li>
              <li>
                <button
                  onClick={onOpenListHotel}
                  className="hover:text-[#FAF6F0] transition-colors cursor-pointer"
                >
                  List Your Hotel or Resort
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-xl font-semibold text-[#FAF6F0] mb-4">
              District Help Desk
            </h4>
            <ul className="space-y-3 text-sm text-[#D6CBB8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B88A44] shrink-0 mt-0.5" />
                <span>Bankura District, West Bengal – 722101, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B88A44] shrink-0" />
                <span>Direct property desk numbers on every listing</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B88A44] shrink-0" />
                <span>concierge@bankurastays.in</span>
              </li>
            </ul>
            <p className="text-xs text-[#D6CBB8]/65 mt-5 leading-relaxed">
              Demo platform showcasing real hotels in Bankura, Bishnupur, Joypur Forest,
              Mukutmanipur, and Susunia/Biharinath Hills.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#274136] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#D6CBB8]/70">
          <div>© {new Date().getFullYear()} Bankura Stays. All rights reserved.</div>
          <div>Peak season: October – March • Nearest major rail hubs: Bankura Jn & Bishnupur</div>
        </div>
      </div>
    </footer>
  );
}
