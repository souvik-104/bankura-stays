import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { formatINR } from '../lib/api';

export default function HotelMap({ hotels = [], selectedSlug = null, height = '520px', single = false }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter =
      single && hotels[0]?.coordinates
        ? [hotels[0].coordinates.lat, hotels[0].coordinates.lng]
        : [23.16, 87.12];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: single ? 13 : 10,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds = [];

    hotels.forEach((hotel) => {
      const lat = hotel.coordinates?.lat;
      const lng = hotel.coordinates?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;

      bounds.push([lat, lng]);
      const isSelected = selectedSlug && hotel.slug === selectedSlug;

      const icon = L.divIcon({
        className: '',
        html: `<div class="bankura-pin ${isSelected ? 'bankura-pin-active' : ''}">${formatINR(hotel.pricePerNight)}</div>`,
        iconSize: [74, 28],
        iconAnchor: [37, 14],
      });

      const marker = L.marker([lat, lng], { icon }).addTo(layer);
      const popupHtml = `
        <div style="min-width:190px;font-family:'Plus Jakarta Sans',sans-serif;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#A9472B;font-weight:700;">${hotel.region}</div>
          <div style="font-size:15px;font-weight:700;color:#1F1A17;margin:2px 0;">${hotel.name}</div>
          <div style="font-size:12px;color:#6E635B;margin-bottom:8px;">★ ${Number(hotel.rating).toFixed(1)} • ${hotel.category}</div>
          <a href="/hotels/${hotel.slug}" style="display:inline-block;padding:5px 12px;background:#1E3A2F;color:#fff;border-radius:999px;font-size:12px;font-weight:600;text-decoration:none;">View & Book →</a>
        </div>
      `;
      marker.bindPopup(popupHtml);
      if (single) marker.openPopup();
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [45, 45] });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], single ? 13 : 12);
    }
  }, [hotels, selectedSlug, single]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-2xl overflow-hidden border border-[#E6DACB] shadow-inner z-0"
    />
  );
}
