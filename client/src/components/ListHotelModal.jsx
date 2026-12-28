import React, { useState } from 'react';
import { X, CheckCircle2, Building2 } from 'lucide-react';
import { api, REGIONS_META } from '../lib/api';

export default function ListHotelModal({ open, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    propertyName: '',
    region: 'Bankura Town',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.createInquiry({ ...form, type: 'list-hotel' });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setForm({
      name: '',
      email: '',
      phone: '',
      propertyName: '',
      region: 'Bankura Town',
      message: '',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF6F0] rounded-3xl w-full max-w-lg border border-[#E6DACB] shadow-2xl overflow-hidden">
        <div className="px-6 py-5 bg-[#1E3A2F] text-[#FAF6F0] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#A9472B] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold leading-none">
                List Your Bankura Property
              </h3>
              <p className="text-xs text-[#D6E3DC] mt-1">
                Stored directly in MongoDB for admin review
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-14 h-14 text-[#1E3A2F] mx-auto" />
              <h4 className="font-display text-3xl font-bold text-[#1F1A17]">
                Thank you, {form.name}!
              </h4>
              <p className="text-sm text-[#6E635B] max-w-sm mx-auto">
                Your listing request for <strong>{form.propertyName || 'your property'}</strong> has
                been saved. Our Bankura partner team can now review it inside the Admin Portal.
              </p>
              <button
                onClick={resetAndClose}
                className="mt-4 px-6 py-2.5 rounded-full bg-[#A9472B] text-white text-sm font-semibold hover:bg-[#87361F] cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Subrata Das"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98300 XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="owner@hotel.in"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                    Region in Bankura *
                  </label>
                  <select
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                  >
                    {REGIONS_META.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                  Hotel / Resort / Homestay Name *
                </label>
                <input
                  required
                  value={form.propertyName}
                  onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
                  placeholder="e.g. Palash Heritage Homestay"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E453E] mb-1">
                  Property Details & Tariff Range *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Number of rooms, amenities, address, and approximate nightly tariff..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DFD3C3] text-sm focus:outline-none focus:border-[#A9472B]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#A9472B] text-white font-semibold text-sm hover:bg-[#87361F] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Property for Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
