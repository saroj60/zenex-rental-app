import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Settings as TransmissionIcon,
  Fuel,
  Snowflake,
  Star,
  CheckCircle,
  Eye,
  ArrowRight,
  Heart,
  Calendar,
  ShieldCheck,
  Zap,
  Clock
} from 'lucide-react';
import { useBooking } from '../../context/BookingContext';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';

export default function VehicleCard({ vehicle, onBookNow }) {
  const navigate = useNavigate();
  const { rentalType, isFavorite, toggleFavorite } = useBooking();

  const isFav = isFavorite(vehicle._id);
  const carImage = vehicle.images?.[0] || '/cars/creta.png';

  // Extract pricing from backend calculation if present or fallback
  const calculated = vehicle.calculatedPricing;
  const durationDays = calculated?.durationDays || 2;
  const dailyRate =
    calculated?.dailyRate ||
    (rentalType === 'self_drive'
      ? vehicle.pricing?.dailySelfDrive || 7000
      : vehicle.pricing?.dailyWithDriver || 8500);

  const totalEstimatedPrice = calculated?.totalEstimatedPrice || dailyRate * durationDays;

  const isAvailable = vehicle.status?.toLowerCase() === 'available' || !vehicle.isBookedForDates;

  const handleCardClick = () => {
    navigate(`/cars/${vehicle.slug || vehicle._id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-elevated hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer"
    >
      {/* 1. Image Container */}
      <div className="relative h-36 sm:h-52 bg-slate-900 overflow-hidden">
        {/* Top Badges */}
        <div className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 flex items-center gap-1 z-10">
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-white/95 backdrop-blur-md text-[#EA580C] shadow-xs">
            {vehicle.category}
          </span>
          {vehicle.isFeatured && (
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs">
              Featured
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(vehicle._id);
          }}
          className="absolute top-2 right-2 sm:top-3.5 sm:right-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center text-slate-500 hover:text-rose-500 shadow-xs transition-colors z-10 cursor-pointer"
          title={isFav ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Vehicle Image */}
        <img
          src={carImage}
          alt={`${vehicle.name} rental car in Nepal`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = '/cars/creta.png';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />

        {/* Status Badge */}
        <div className="hidden sm:block absolute bottom-3 left-3.5 z-10">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 backdrop-blur-md ${
              isAvailable
                ? 'bg-emerald-100/95 text-emerald-800'
                : 'bg-amber-100/95 text-amber-800'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            {isAvailable ? 'Available Now' : 'Reserved for Dates'}
          </span>
        </div>

        {/* Rating Badge */}
        <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3.5 z-10 flex items-center gap-0.5 sm:gap-1 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold text-slate-800 shadow-xs">
          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
          <span>{vehicle.rating || 4.8}</span>
          <span className="hidden sm:inline text-slate-400 text-[10px]">({vehicle.reviewCount || 95})</span>
        </div>
      </div>

      {/* 2. Content Body */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
        
        {/* Title, Brand & Registration */}
        <div>
          <div className="flex items-baseline justify-between gap-1">
            <h3 className="text-xs sm:text-base font-black text-slate-900 group-hover:text-[#EA580C] transition-colors truncate">
              {vehicle.name}
            </h3>
            <span className="hidden sm:inline text-xs font-semibold text-slate-400 flex-shrink-0 ml-2">
              {vehicle.modelYear || 2024}
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5 truncate">
            {vehicle.brand} <span className="hidden sm:inline">• <span className="text-slate-400 font-mono text-[11px]">{vehicle.registrationNumber}</span></span>
          </p>
        </div>

        {/* Specifications Pill Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 py-2 sm:py-2.5 border-y border-slate-100 text-[10px] sm:text-[11px] text-slate-600 font-semibold text-center">
          <div className="p-1 sm:p-1.5 bg-slate-50 rounded-lg sm:rounded-xl flex flex-col items-center justify-center">
            <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 mb-0.5 sm:mb-1" />
            <span>{vehicle.seats} Seats</span>
          </div>
          <div className="p-1 sm:p-1.5 bg-slate-50 rounded-lg sm:rounded-xl flex flex-col items-center justify-center">
            <TransmissionIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 mb-0.5 sm:mb-1" />
            <span className="truncate max-w-full">{vehicle.transmission || 'Auto'}</span>
          </div>
          <div className="hidden sm:flex p-1.5 bg-slate-50 rounded-xl flex-col items-center justify-center">
            <Fuel className="w-3.5 h-3.5 text-slate-400 mb-1" />
            <span className="truncate">{vehicle.fuelType || 'Petrol'}</span>
          </div>
          <div className="hidden sm:flex p-1.5 bg-slate-50 rounded-xl flex-col items-center justify-center">
            <Snowflake className="w-3.5 h-3.5 text-[#EA580C] mb-1" />
            <span>{vehicle.hasAC !== false ? 'AC' : 'Non-AC'}</span>
          </div>
        </div>

        {/* Rental Mode Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
          <span className="text-slate-400 font-medium">Rental Mode:</span>
          <span className="text-[#EA580C] font-black capitalize">
            {rentalType === 'self_drive' ? 'Self Drive' : 'With Driver'}
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-400">{durationDays} {durationDays === 1 ? 'day trip' : 'days trip'}</span>
        </div>

        {/* 3. Pricing & Actions Bar */}
        <div className="pt-1 sm:pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="hidden sm:block text-[10px] font-black uppercase tracking-wider text-slate-400">
              Total ({durationDays} {durationDays === 1 ? 'Day' : 'Days'})
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xs sm:text-base font-black text-slate-900">
                NPR {totalEstimatedPrice.toLocaleString()}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold block">
              NPR {dailyRate.toLocaleString()} / day
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hello Nepal On Wheel, I'd like to inquire about ${vehicle.name} (NPR ${dailyRate.toLocaleString()}/day).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Inquire on WhatsApp"
              className="shrink-0 p-2 sm:p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
            </a>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={(e) => {
                e.stopPropagation();
                if (onBookNow) onBookNow(vehicle);
              }}
              className="flex-1 sm:flex-none px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] sm:text-xs font-black shadow-md shadow-orange-600/25 flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Book</span>
              <span className="hidden sm:inline">Now</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
