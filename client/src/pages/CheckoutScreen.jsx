import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Car,
  UserCheck,
  ArrowRight,
  ChevronLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { useBooking } from '../context/BookingContext';
import api from '../services/api';
import { NEPAL_CITIES } from '../constants/nepalCities';
import {
  BOOKING_TIME_OPTIONS,
  calculateDays,
  getRoutePricing,
  buildWhatsAppBookingUrl,
} from '../utils/whatsappBooking';

export default function CheckoutScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const targetVehicleId = id || searchParams.get('vehicleId');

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

  const [vehicle, setVehicle] = useState(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);
  const [pickupTime, setPickupTime] = useState(ctxPickupTime || '09:00 AM');
  const [returnTime, setReturnTime] = useState(ctxReturnTime || '06:00 PM');
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchVehicle = async () => {
      setLoadingVehicle(true);
      try {
        if (targetVehicleId) {
          const res = await api.get(`/vehicles/${targetVehicleId}`);
          if (isMounted) setVehicle(res.data.data);
        } else {
          const res = await api.get('/vehicles');
          if (isMounted && res.data.data?.length > 0) {
            setVehicle(res.data.data[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load vehicle for booking:', err);
      } finally {
        if (isMounted) setLoadingVehicle(false);
      }
    };
    fetchVehicle();
    return () => {
      isMounted = false;
    };
  }, [targetVehicleId]);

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

  if (loadingVehicle) {
    return (
      <div className="min-h-[70vh] bg-[#F5F8FC] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#0755C9]" />
          <span className="text-sm font-bold">Loading vehicle details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to="/cars"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0755C9] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Available Cars</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Booking Form (Location, Time, Mode) */}
          <form
            onSubmit={handleBookWhatsApp}
            className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 sm:p-7 space-y-5"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase tracking-wider mb-2">
                <WhatsAppIcon className="w-3 h-3" />
                Direct WhatsApp Booking
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Complete Your Trip Details
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Choose your pickup & drop-off location, dates, and time, then send directly via WhatsApp.
              </p>
            </div>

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
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRentalType('self_drive')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    rentalType === 'self_drive'
                      ? 'bg-[#0755C9] text-white border-[#0755C9] shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Car className="w-4 h-4" />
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
                  <UserCheck className="w-4 h-4" />
                  <span>With Driver</span>
                </button>
              </div>
            </div>

            {/* Pickup & Drop-off Locations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0755C9]" />
                  <span>Pickup Location</span>
                </label>
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
                >
                  {NEPAL_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Drop-off Location</span>
                </label>
                <select
                  value={dropoffLocation}
                  onChange={(e) => setDropoffLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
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
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#0755C9]" />
                  <span>Pickup Date</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0755C9]" />
                  <span>Pickup Time</span>
                </label>
                <select
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
                >
                  {BOOKING_TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>Return Date</span>
                </label>
                <input
                  type="date"
                  min={startDate || todayStr}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Return Time</span>
                </label>
                <select
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0755C9] outline-none"
                >
                  {BOOKING_TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm sm:text-base font-black shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Send Booking via WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Right: Vehicle & Price Summary */}
          <aside className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <img
                src={vehicle?.images?.[0] || '/cars/creta.png'}
                alt={vehicle?.name}
                className="w-20 h-14 object-cover rounded-xl bg-slate-100 shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0755C9]">
                  {vehicle?.category || 'Vehicle'}
                </span>
                <h2 className="text-base font-black text-slate-900 truncate">
                  {vehicle?.name || 'Selected Car'}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {rentalType === 'self_drive' ? 'Self Drive' : 'With Driver'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Daily Rate</span>
                <span className="font-bold text-slate-900 font-mono">
                  NPR {dailyRate.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  Duration ({durationDays} {durationDays === 1 ? 'Day' : 'Days'})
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
              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-black text-slate-900 text-sm">Estimated Total</span>
                <span className="text-xl font-black text-[#0755C9] font-mono">
                  NPR {totalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Your trip details will open directly in WhatsApp for instant confirmation.</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
