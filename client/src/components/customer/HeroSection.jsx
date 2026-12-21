import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  Star,
  Search,
  ArrowRight,
  Compass,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import CarSearchWidget from './CarSearchWidget';
import QuickEnquiryModal from './QuickEnquiryModal';
import { FEATURED_NEPAL_CITIES } from '../../constants/cityShowcaseData';

const HERO_CARS = [
  {
    name: 'Hyundai Creta 4WD',
    tag: 'SUV • Self Drive / Chauffeur',
    price: 'From NPR 7,000/day',
    image: '/cars/creta.png',
  },
  {
    name: 'Toyota Fortuner 4x4',
    tag: 'Premium Mountain SUV',
    price: 'From NPR 14,500/day',
    image: '/cars/fortuner.jpg',
  },
  {
    name: 'BYD Atto 3 EV',
    tag: 'Electric • Zero Emission',
    price: 'From NPR 8,500/day',
    image: '/cars/ev.jpg',
  },
  {
    name: 'Mahindra Scorpio 4x4',
    tag: 'Rugged Trail SUV',
    price: 'From NPR 9,000/day',
    image: '/cars/scorpio.jpg',
  },
  {
    name: 'Suzuki Swift',
    tag: 'City Hatchback',
    price: 'From NPR 4,500/day',
    image: '/cars/swift.jpg',
  },
  {
    name: 'Toyota Hiace',
    tag: 'Group Tour Van',
    price: 'From NPR 12,000/day',
    image: '/cars/hiace.jpg',
  },
];

export default function HeroSection() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_CARS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_CARS.length) % HERO_CARS.length);
  };

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_CARS.length);
  };

  const scrollToSearch = () => {
    const el = document.getElementById('search-widget-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/cars');
    }
  };

  const currentCar = HERO_CARS[activeSlide];

  return (
    <section
      className="relative overflow-hidden bg-[#071E30] pt-8 pb-12 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-Bleed Sliding Car Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="flex h-full w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {HERO_CARS.map((car, idx) => (
            <div key={car.name} className="relative w-full h-full shrink-0">
              <img
                src={car.image}
                alt={`${car.name} rental in Nepal`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'low'}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.target.src = '/cars/fortuner.jpg';
                }}
              />
            </div>
          ))}
        </div>

        {/* Contrast & Bottom Fade Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#091627]/80 via-[#071E30]/60 to-[#F5F8FC]" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#091627]/20 to-[#091627]/65" />
      </div>

      {/* Left / Right Full-Hero Slide Controls */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous car"
        className="hidden sm:flex absolute left-4 lg:left-6 top-1/3 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-slate-950/80 text-white border border-white/20 items-center justify-center backdrop-blur-md transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next car"
        className="hidden sm:flex absolute right-4 lg:right-6 top-1/3 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-slate-950/80 text-white border border-white/20 items-center justify-center backdrop-blur-md transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10 w-full">
        
        {/* 1. Combined Trust Badge (Compact Single Row) */}
        <div className="flex items-center justify-center mb-3 sm:mb-5">
          <div className="inline-flex items-center gap-1.5 xs:gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white text-[11px] font-semibold shadow-xs max-w-full">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span className="font-bold tracking-tight">Nepal's #1 Fleet</span>
            <span className="text-white/30">•</span>
            <div className="flex items-center gap-1 text-amber-300 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>4.9★ (2.4k+ Trips)</span>
            </div>
          </div>
        </div>

        {/* 2. Hero Heading & Shortened Description */}
        <div className="text-center max-w-4xl mx-auto space-y-2 sm:space-y-3 mb-4 sm:mb-6 px-1">
          {/* Max 2 Lines Heading */}
          <h1 className="text-[24px] xs:text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.18] max-w-4xl mx-auto">
            Car Rental in Nepal –{' '}
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-200 bg-clip-text text-transparent">
              Explore Nepal on Your Own Terms
            </span>
          </h1>

          {/* Shortened 2-3 Readable Lines Description */}
          <p className="text-xs sm:text-base lg:text-lg text-slate-300 font-medium max-w-xl mx-auto leading-relaxed px-1">
            Premium 4WD SUVs, sedans & vans with self-drive freedom or licensed mountain chauffeurs across Kathmandu, Pokhara & beyond.
          </p>

          {/* 3. Streamlined CTAs: Primary + Quote + Explore */}
          <div className="flex flex-wrap items-center justify-center gap-2 xs:gap-3 pt-1 sm:pt-2 w-full max-w-xl mx-auto">
            {/* Primary Action Button */}
            <button
              type="button"
              onClick={scrollToSearch}
              className="w-full xs:w-auto px-6 py-2.5 sm:py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white font-black text-xs sm:text-sm shadow-lg shadow-orange-700/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Book Your Car</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Quick Quote Modal Button */}
            <button
              type="button"
              onClick={() => setShowQuoteModal(true)}
              className="w-full xs:w-auto px-5 py-2.5 sm:py-3 min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Get a Rental Quote</span>
            </button>

            {/* Secondary Fleet Action Link */}
            <button
              type="button"
              onClick={() => navigate('/cars')}
              className="w-full xs:w-auto px-3.5 py-2 text-xs sm:text-sm font-bold text-sky-200 hover:text-white flex items-center justify-center gap-1 transition-colors cursor-pointer hover:bg-white/5 rounded-xl"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>Explore Vehicles</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <QuickEnquiryModal isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} />
        </div>

        {/* 4. Active Background Vehicle Pill & Slide Indicators */}
        <div className="flex flex-col items-center justify-center gap-2.5 my-4 sm:my-6">
          <button
            type="button"
            onClick={() => navigate('/cars')}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-950/70 hover:bg-slate-950/85 backdrop-blur-md border border-white/20 text-white text-[11px] sm:text-xs shadow-lg transition-all cursor-pointer"
          >
            <Car className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-bold">{currentCar.name}</span>
            <span className="text-white/30">•</span>
            <span className="font-black text-amber-300">{currentCar.price}</span>
          </button>

          <div className="flex items-center justify-center gap-1.5">
            {HERO_CARS.map((car, index) => (
              <button
                key={car.name}
                type="button"
                onClick={() => setActiveSlide(index)}
                aria-label={`Show ${car.name}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  index === activeSlide
                    ? 'w-7 bg-sky-400 shadow-sm'
                    : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 4b. Pinned Hanging City Photo Gallery (Auto-sliding marquee on mobile, centered row on sm+) */}
        <div className="sm:hidden overflow-hidden py-3 mb-2 -mx-3.5">
          <div className="animate-city-marquee flex items-center gap-3 px-2">
            {[...FEATURED_NEPAL_CITIES, ...FEATURED_NEPAL_CITIES].map((city, idx) => (
              <button
                key={`${city.slug}-${idx}`}
                type="button"
                onClick={() => navigate(`/car-rental-${city.slug}`)}
                title={`Car Rental in ${city.name}`}
                className={`group relative shrink-0 bg-white p-1.5 pb-2.5 rounded-xl shadow-xl border border-white/80 transform ${city.tilt} hover:rotate-0 hover:scale-110 transition-all duration-300 cursor-pointer`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full ${city.pinColor} ring-2 ring-white shadow-md z-10`}
                />
                <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-200">
                  <img
                    src={city.image}
                    alt={city.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <span className="block mt-1 text-[10px] font-black text-slate-800 tracking-tight text-center truncate max-w-[68px]">
                  {city.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-center gap-4 py-3 px-2 mb-4">
          {FEATURED_NEPAL_CITIES.map((city) => (
            <button
              key={city.slug}
              type="button"
              onClick={() => navigate(`/car-rental-${city.slug}`)}
              title={`Car Rental in ${city.name}`}
              className={`group relative shrink-0 bg-white p-1.5 pb-2.5 rounded-xl shadow-xl border border-white/80 transform ${city.tilt} hover:rotate-0 hover:scale-110 hover:z-30 transition-all duration-300 cursor-pointer`}
            >
              {/* Pushpin at top center */}
              <span
                aria-hidden="true"
                className={`absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full ${city.pinColor} ring-2 ring-white shadow-md z-10`}
              />
              <div className="w-20 h-14 rounded-lg overflow-hidden bg-slate-200">
                <img
                  src={city.image}
                  alt={city.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="block mt-1 text-[10px] font-black text-slate-800 tracking-tight text-center truncate max-w-[80px]">
                {city.name}
              </span>
            </button>
          ))}
        </div>

        {/* 5. Car Search Widget Mounted Prominently */}
        <div id="search-widget-section" className="relative z-20 pt-2 sm:pt-4">
          <CarSearchWidget />
        </div>

        {/* 6. Value Prop Micro-Highlights Below Search Card */}
        <div className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 text-center">
          <div className="bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="block text-base sm:text-lg font-black text-[#0A2A43]">42+</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Fleet Vehicles</span>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="block text-base sm:text-lg font-black text-emerald-600">100%</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Insured Fleet</span>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="block text-base sm:text-lg font-black text-[#EA580C]">Self Drive</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">& With Driver</span>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="block text-base sm:text-lg font-black text-amber-600">24/7</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Highway Rescue</span>
          </div>
        </div>

      </div>
    </section>
  );
}
