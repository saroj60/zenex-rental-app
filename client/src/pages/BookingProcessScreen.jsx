import React, { useState } from 'react';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Car,
  UserCheck,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { useBooking } from '../context/BookingContext';
import { NEPAL_CITIES } from '../constants/nepalCities';
import {
  BOOKING_TIME_OPTIONS,
  calculateDays,
  getRoutePricing,
  buildWhatsAppBookingUrl,
} from '../utils/whatsappBooking';

const BookingProcessScreen = ({ vehicle, onClose }) => {
  const {
    rentalType,
    setRentalType,
    pickupLocation,
    setPickupLocation,
    dropoffLocation,
    setDropoffLocation,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    pickupTime: ctxPickupTime,
    returnTime: ctxReturnTime,
  } = useBooking();

  const [pickupTime, setPickupTime] = useState(ctxPickupTime || '09:00 AM');
  const [returnTime, setReturnTime] = useState(ctxReturnTime || '06:00 PM');
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const durationDays = calculateDays(startDate, endDate);
  const dailyRate =
    rentalType === 'self_drive'
      ? vehicle?.pricing?.dailySelfDrive || 7000
      : vehicle?.pricing?.dailyWithDriver || 8500;
  const baseRental = dailyRate * durationDays;
  const routePricing = getRoutePricing(pickupLocation, dropoffLocation);
  const intercityFee = routePricing.fee;
  const totalPrice = baseRental + intercityFee;

  const handleBookWhatsApp = (e) => {
    e.preventDefault();
    if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) {
      setError('Please select a valid pickup and return date.');
      return;
    }
    setError('');
    const url = buildWhatsAppBookingUrl({
      vehicleName: vehicle?.name,
      rentalType,
      pickupLocation,
      dropoffLocation,
      startDate,
      endDate,
      pickupTime,
      returnTime,
      durationDays,
      dailyRate,
      routeLabel: routePricing.label,
      intercityFee,
      totalPrice,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0E1F33] to-[#10243A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={vehicle?.images?.[0] || '/cars/creta.png'}
              alt={vehicle?.name}
              className="w-14 h-10 object-cover rounded-xl bg-white/10 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Quick WhatsApp Booking
              </p>
              <h2 className="text-sm sm:text-base font-black truncate">{vehicle?.name}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleBookWhatsApp} className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Rental Mode */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
              Rental Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRentalType('self_drive')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  rentalType === 'self_drive'
                    ? 'bg-[#0755C9] text-white border-[#0755C9] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Self Drive</span>
              </button>
              <button
                type="button"
                onClick={() => setRentalType('with_driver')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  rentalType === 'with_driver'
                    ? 'bg-[#0755C9] text-white border-[#0755C9] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>With Driver</span>
              </button>
            </div>
          </div>

          {/* Pickup & Drop-off Locations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <MapPin className="w-3.5 h-3.5 text-[#0755C9]" />
                <span>Pickup Location</span>
              </label>
              <select
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              >
                {NEPAL_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Drop-off Location</span>
              </label>
              <select
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              >
                {NEPAL_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates & Times */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#0755C9]" />
                <span>Pickup Date</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#0755C9]" />
                <span>Pickup Time</span>
              </label>
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              >
                {BOOKING_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Return Date</span>
              </label>
              <input
                type="date"
                min={startDate || todayStr}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>Return Time</span>
              </label>
              <select
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
              >
                {BOOKING_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>
                Rental ({durationDays} {durationDays === 1 ? 'Day' : 'Days'} × NPR {dailyRate.toLocaleString()})
              </span>
              <span className="font-bold text-slate-900 font-mono">
                NPR {baseRental.toLocaleString()}
              </span>
            </div>
            {intercityFee > 0 && (
              <div className="flex justify-between gap-2 text-slate-600">
                <span>{routePricing.label}</span>
                <span className="font-bold text-slate-900 font-mono shrink-0">
                  NPR {intercityFee.toLocaleString()}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
              <span className="font-black text-slate-900 text-sm">Estimated Total</span>
              <span className="text-lg font-black text-[#0755C9] font-mono">
                NPR {totalPrice.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Submit to WhatsApp */}
          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-black shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Send Booking via WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingProcessScreen;
