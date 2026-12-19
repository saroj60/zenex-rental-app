import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { NEPAL_CITIES } from '../../constants/nepalCities';
import { STATIC_VEHICLES } from '../../constants/vehiclesData';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';
import { addEnquiry } from '../../utils/enquiriesStore';
import {
  trackBookingFormStart,
  trackBookingFormSubmit,
  trackQuoteRequest,
  trackWhatsAppClick,
} from '../../utils/analytics';

const RENTAL_TYPES = ['Self Drive', 'With Driver', 'Airport Transfer', 'Long-Term Rental'];

export default function QuickEnquiryModal({ isOpen, onClose, defaultVehicle = '', defaultPickup = 'Kathmandu' }) {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    pickupLocation: defaultPickup,
    destination: '',
    pickupDate: today,
    returnDate: today,
    vehicle: defaultVehicle,
    rentalType: 'With Driver',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submittedEntry, setSubmittedEntry] = useState(null);

  if (!isOpen) return null;

  const update = (key, value) => {
    trackBookingFormStart('quick_enquiry');
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const buildWhatsAppUrl = (entry) => {
    const lines = [
      'Hello Nepal On Wheel, I would like to request a car rental quote:',
      entry.id ? `Enquiry ID: ${entry.id}` : '',
      `Name: ${entry.customerName}`,
      `Phone: ${entry.phone}`,
      `Rental Type: ${entry.rentalType}`,
      `Pickup: ${entry.pickupLocation}`,
      `Destination: ${entry.destination}`,
      `Dates: ${entry.pickupDate} to ${entry.returnDate}`,
      entry.vehicle ? `Vehicle: ${entry.vehicle}` : 'Vehicle: Need recommendation',
      entry.notes ? `Notes: ${entry.notes}` : '',
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) return setError('Please enter your full name.');
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      return setError('Please enter a valid phone or WhatsApp number.');
    }
    if (!form.pickupLocation.trim()) return setError('Please select a pickup location.');
    if (!form.destination.trim()) return setError('Please enter your destination.');
    if (!form.pickupDate || !form.returnDate) return setError('Please choose pickup and return dates.');
    if (form.returnDate < form.pickupDate) {
      return setError('Return date must be on or after the pickup date.');
    }

    const entry = addEnquiry({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      pickupLocation: form.pickupLocation.trim(),
      destination: form.destination.trim(),
      pickupDate: form.pickupDate,
      returnDate: form.returnDate,
      vehicle: form.vehicle,
      rentalType: form.rentalType,
      notes: form.notes.trim(),
    });

    trackBookingFormSubmit('quick_enquiry', form.rentalType);
    trackQuoteRequest(form.rentalType, form.pickupLocation);
    setSubmittedEntry(entry);
  };

  const handleResetAndClose = () => {
    setSubmittedEntry(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enquiry-title"
    >
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden my-6 max-h-[92vh] overflow-y-auto">
        <div className="bg-[#071E30] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="quick-enquiry-title" className="text-lg font-black">
              Get a Rental Quote
            </h2>
            <p className="text-xs text-sky-200">Quick enquiry — no payment required</p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close quote modal"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedEntry ? (
          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-[#0A2A43]">Enquiry Saved!</h3>
            <p className="text-sm text-slate-600">
              Reference <strong className="font-mono">{submittedEntry.id}</strong> has been logged. For the fastest quote confirmation, send your enquiry directly on WhatsApp.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a
                href={buildWhatsAppUrl(submittedEntry)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('quote_modal_success', submittedEntry.vehicle)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Customer Name *</span>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => update('customerName', e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Phone / WhatsApp *</span>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="+977 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Email (optional)</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Rental Type *</span>
                <select
                  value={form.rentalType}
                  onChange={(e) => update('rentalType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#EA580C]"
                >
                  {RENTAL_TYPES.map((rt) => (
                    <option key={rt} value={rt}>{rt}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Pickup Location *</span>
                <select
                  value={form.pickupLocation}
                  onChange={(e) => update('pickupLocation', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#EA580C]"
                >
                  {NEPAL_CITIES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Destination *</span>
                <input
                  required
                  value={form.destination}
                  onChange={(e) => update('destination', e.target.value)}
                  placeholder="e.g. Pokhara, Chitwan, TIA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Pickup Date *</span>
                <input
                  required
                  type="date"
                  min={today}
                  value={form.pickupDate}
                  onChange={(e) => update('pickupDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700 text-xs">Return Date *</span>
                <input
                  required
                  type="date"
                  min={form.pickupDate || today}
                  value={form.returnDate}
                  onChange={(e) => update('returnDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700 text-xs">Preferred Vehicle</span>
                <select
                  value={form.vehicle}
                  onChange={(e) => update('vehicle', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="">Any / Recommend best vehicle</option>
                  {STATIC_VEHICLES.map((v) => (
                    <option key={v.slug} value={v.name}>
                      {v.name} ({v.seats} seats • {v.transmission})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700 text-xs">Additional Requirements</span>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => update('notes', e.target.value)}
                  placeholder="Flight number, luggage count, child seat, etc."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EA580C]"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-black shadow-md cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Submit Enquiry</span>
              </button>
              <a
                href={buildWhatsAppUrl(form)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('quote_modal_direct', form.vehicle)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
