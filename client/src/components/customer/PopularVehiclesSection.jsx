import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Fuel,
  Settings as TransmissionIcon,
  Snowflake,
  Star,
  CheckCircle,
  Car,
  UserCheck,
  ArrowRight,
  Loader2,
  Heart,
  Eye,
  Zap,
  ShieldAlert
} from 'lucide-react';
import { useBooking } from '../../context/BookingContext';
import api from '../../services/api';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';

const FALLBACK_VEHICLES = [
  { _id: 'fallback-creta', name: 'Hyundai Creta', brand: 'Hyundai', category: 'SUV', seats: 5, transmission: 'Automatic', fuelType: 'Petrol', isFeatured: true, rating: 4.9, reviewCount: 142, images: ['/cars/creta.png'], pricing: { dailyWithDriver: 8500, dailySelfDrive: 7000 } },
  { _id: 'fallback-fortuner', name: 'Toyota Fortuner', brand: 'Toyota', category: 'SUV', seats: 7, transmission: 'Automatic', fuelType: 'Diesel', isFeatured: true, rating: 4.9, reviewCount: 98, images: ['/cars/fortuner.jpg'], pricing: { dailyWithDriver: 16000, dailySelfDrive: 14000 } },
  { _id: 'fallback-ev', name: 'BYD Atto 3', brand: 'BYD', category: 'Electric Vehicles', seats: 5, transmission: 'Automatic', fuelType: 'Electric', isFeatured: true, rating: 4.8, reviewCount: 76, images: ['/cars/ev.jpg'], pricing: { dailyWithDriver: 9500, dailySelfDrive: 8500 } },
  { _id: 'fallback-scorpio', name: 'Mahindra Scorpio 4x4', brand: 'Mahindra', category: 'SUV', seats: 7, transmission: 'Manual', fuelType: 'Diesel', isFeatured: false, rating: 4.7, reviewCount: 115, images: ['/cars/scorpio.jpg'], pricing: { dailyWithDriver: 10500, dailySelfDrive: 9000 } },
  { _id: 'fallback-swift', name: 'Suzuki Swift', brand: 'Suzuki', category: 'Hatchback', seats: 5, transmission: 'Manual', fuelType: 'Petrol', isFeatured: false, rating: 4.8, reviewCount: 164, images: ['/cars/swift.jpg'], pricing: { dailyWithDriver: 5200, dailySelfDrive: 3800 } },
  { _id: 'fallback-hiace', name: 'Toyota Hiace', brand: 'Toyota', category: 'Van/Hiace', seats: 14, transmission: 'Manual', fuelType: 'Diesel', isFeatured: false, rating: 4.8, reviewCount: 89, images: ['/cars/hiace.jpg'], pricing: { dailyWithDriver: 12000, dailySelfDrive: 10500 } },
];

const CATEGORIES = [
  { id: 'all', label: 'All Fleet' },
  { id: 'SUV', label: 'SUV' },
  { id: 'Hatchback', label: 'Hatchback' },
  { id: 'Sedan', label: 'Sedan' },
  { id: 'Premium', label: 'Premium' },
  { id: 'Van/Hiace', label: 'Van / Hiace' },
  { id: 'Electric Vehicles', label: 'Electric (EV)' },
];

export default function PopularVehiclesSection() {
  const navigate = useNavigate();
  const { rentalType, isFavorite, toggleFavorite, setSelectedCategory } = useBooking();

  const [activeCategory, setActiveCategory] = useState('all');
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVehicles();
  }, [activeCategory]);

  const fetchVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (activeCategory !== 'all') {
        params.category = activeCategory;
      }
      const res = await api.get('/vehicles', { params });
      if (res.data?.data) {
        setVehicles(res.data.data);
      }
    } catch (err) {
      console.error('Error loading vehicles, using fallback fleet:', err);
      const filtered =
        activeCategory === 'all'
          ? FALLBACK_VEHICLES
          : FALLBACK_VEHICLES.filter((v) => v.category === activeCategory);
      setVehicles(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handleBookVehicle = (vehicle) => {
    setSelectedCategory(vehicle.category);
    navigate(`/cars/${vehicle._id || vehicle.slug}`);
  };

  const handleViewDetails = (vehicle) => {
    navigate(`/cars/${vehicle._id || vehicle.slug}`);
  };

  return (
    <section id="popular-vehicles" className="py-20 bg-[#F5F8FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/70 text-[#0755C9] text-xs font-black uppercase tracking-wider mb-2">
              <Car className="w-3.5 h-3.5" />
              <span>Verified Nepal Rental Fleet</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#10243A] tracking-tight">
              Find Your Perfect Ride
            </h2>
            <p className="text-sm sm:text-base text-slate-500 font-medium mt-1 max-w-xl">
              Choose from our carefully selected collection of rental vehicles, all insured and inspected for Nepal highway conditions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/cars')}
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-extrabold shadow-2xs hover:shadow-sm transition-all"
          >
            <span>View All Fleet</span>
            <ArrowRight className="w-4 h-4 text-[#0755C9]" />
          </button>
        </div>

        {/* Category Pills Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0755C9] text-white shadow-md shadow-blue-600/20'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Vehicle Cards Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#0755C9]" />
            <span className="text-sm font-semibold">Loading available vehicles from Nepal fleet...</span>
          </div>
        ) : error ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm">
            <ShieldAlert className="w-8 h-8 text-rose-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800">{error}</p>
            <button
              onClick={fetchVehicles}
              className="mt-4 px-4 py-2 rounded-xl bg-[#0755C9] text-white text-xs font-bold"
            >
              Retry
            </button>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
            <Car className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-black text-slate-800">No vehicles available in this category</h3>
            <p className="text-xs text-slate-500 mt-1">Try switching categories or view our full fleet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
            {vehicles.map((v) => {
              const carImage = v.images?.[0] || '/cars/creta.png';
              const priceWithDriver = v.pricing?.dailyWithDriver || 8500;
              const priceSelfDrive = v.pricing?.dailySelfDrive || 7000;
              const activePrice = rentalType === 'self_drive' ? priceSelfDrive : priceWithDriver;
              const isFav = isFavorite(v._id);

              return (
                <div
                  key={v._id}
                  onClick={() => handleViewDetails(v)}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-elevated hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group cursor-pointer"
                >
                  {/* Image & Badges Container */}
                  <div className="relative h-36 sm:h-52 bg-slate-900 overflow-hidden">
                    {/* Top Tag Badges */}
                    <div className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 flex items-center gap-1 z-10">
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-white/95 backdrop-blur-md text-[#0755C9] shadow-xs">
                        {v.category}
                      </span>
                      {v.isFeatured && (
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
                        toggleFavorite(v._id);
                      }}
                      className="absolute top-2 right-2 sm:top-3.5 sm:right-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center text-slate-500 hover:text-rose-500 shadow-xs transition-colors z-10 cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`}
                      />
                    </button>

                    {/* Vehicle Photography */}
                    <img
                      src={carImage}
                      alt={v.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = '/cars/creta.png';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />

                    {/* Status Pill */}
                    <div className="hidden sm:block absolute bottom-3 left-3.5 z-10">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 backdrop-blur-md ${
                          v.status === 'rented'
                            ? 'bg-amber-100/95 text-amber-800'
                            : 'bg-emerald-100/95 text-emerald-800'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${v.status === 'rented' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                        {v.status === 'rented' ? 'Currently Rented' : 'Available Now'}
                      </span>
                    </div>

                    {/* Rating Pill */}
                    <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3.5 z-10 flex items-center gap-0.5 sm:gap-1 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold text-slate-800 shadow-xs">
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                      <span>{v.rating || 4.8}</span>
                      <span className="hidden sm:inline text-slate-400 text-[10px]">({v.reviewCount || 120})</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                    {/* Title & Brand */}
                    <div>
                      <div className="flex items-baseline justify-between gap-1">
                        <h3 className="text-xs sm:text-base font-black text-slate-900 group-hover:text-[#0755C9] transition-colors truncate">
                          {v.name}
                        </h3>
                        <span className="hidden sm:inline text-xs font-semibold text-slate-400 shrink-0">
                          {v.modelYear || 2024}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">
                        {v.brand} <span className="hidden sm:inline">• <span className="text-slate-400 font-mono text-[11px]">{v.registrationNumber}</span></span>
                      </p>
                    </div>

                    {/* Specification Badges */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 py-2 sm:py-3 border-y border-slate-100 text-[10px] sm:text-[11px] text-slate-600 font-semibold">
                      <div className="flex flex-col items-center justify-center p-1 sm:p-1.5 bg-slate-50 rounded-lg sm:rounded-xl">
                        <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 mb-0.5 sm:mb-1" />
                        <span>{v.seats} Seats</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-1 sm:p-1.5 bg-slate-50 rounded-lg sm:rounded-xl">
                        <TransmissionIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 mb-0.5 sm:mb-1" />
                        <span className="truncate max-w-full">{v.transmission || 'Manual'}</span>
                      </div>
                      <div className="hidden sm:flex flex-col items-center justify-center p-1.5 bg-slate-50 rounded-xl">
                        <Fuel className="w-3.5 h-3.5 text-slate-400 mb-1" />
                        <span className="truncate">{v.fuelType || 'Petrol'}</span>
                      </div>
                      <div className="hidden sm:flex flex-col items-center justify-center p-1.5 bg-slate-50 rounded-xl">
                        <Snowflake className="w-3.5 h-3.5 text-[#0755C9] mb-1" />
                        <span>{v.hasAC !== false ? 'AC' : 'Non-AC'}</span>
                      </div>
                    </div>

                    {/* Rental Mode Support */}
                    <div className="hidden sm:flex items-center gap-2 text-[11px] font-bold text-slate-500">
                      <span className="text-slate-400 font-medium">Options:</span>
                      <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <CheckCircle className="w-3 h-3" /> With Driver
                      </span>
                      <span className="flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        <CheckCircle className="w-3 h-3" /> Self Drive
                      </span>
                    </div>

                    {/* Price & Action Buttons */}
                    <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100">
                      <div>
                        <span className="hidden sm:block text-[10px] font-black uppercase tracking-wider text-slate-400">
                          Daily Rate (NPR)
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs sm:text-lg font-black text-slate-900">
                            NPR {activePrice.toLocaleString()}
                          </span>
                          <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium">/ day</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <a
                          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            `Hello Zenex Car, I'd like to inquire about ${v.name} (NPR ${activePrice.toLocaleString()}/day).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Inquire on WhatsApp"
                          className="shrink-0 p-2 sm:p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white transition-colors"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                        </a>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookVehicle(v);
                          }}
                          className="flex-1 sm:flex-none px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#0755C9] hover:bg-blue-700 text-white text-[11px] sm:text-xs font-black shadow-md shadow-blue-600/20 flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer"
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
            })}
          </div>
        )}

      </div>
    </section>
  );
}
