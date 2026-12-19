import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Clock, Route } from 'lucide-react';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { useBooking } from '../../context/BookingContext';

const INTERCITY_ROUTES = [
  {
    from: 'Kathmandu',
    to: 'Pokhara',
    pickup: 'Kathmandu',
    dropoff: 'Pokhara',
    distance: '~200 km',
    duration: '6–7 hrs',
    price: 'NPR 9,500',
    tag: 'Most Popular',
  },
  {
    from: 'Kathmandu',
    to: 'Chitwan',
    pickup: 'Kathmandu',
    dropoff: 'Chitwan (Bharatpur)',
    distance: '~165 km',
    duration: '5 hrs',
    price: 'NPR 8,500',
    tag: 'Safari Route',
  },
  {
    from: 'Kathmandu',
    to: 'Lumbini',
    pickup: 'Kathmandu',
    dropoff: 'Lumbini',
    distance: '~285 km',
    duration: '7–8 hrs',
    price: 'NPR 12,500',
    tag: 'Heritage',
  },
  {
    from: 'Pokhara',
    to: 'Mustang',
    pickup: 'Pokhara',
    dropoff: 'Mustang (Jomsom)',
    distance: '~160 km',
    duration: '6 hrs',
    price: 'NPR 16,500',
    tag: '4WD SUV',
  },
];

export default function IntercityRoutesSection() {
  const navigate = useNavigate();
  const { setPickupLocation, setDropoffLocation } = useBooking();

  const handleBookRoute = (route) => {
    setPickupLocation(route.pickup);
    setDropoffLocation(route.dropoff);
    navigate('/cars?trip=intercity');
  };

  return (
    <section className="py-10 sm:py-14 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black uppercase tracking-wider mb-2">
              <Route className="w-3.5 h-3.5" />
              Intercity One-Way & Round Trip
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Popular Intercity Routes
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Book a city-to-city drop or round trip with transparent outstation pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/cars?trip=intercity')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#EA580C] hover:underline cursor-pointer"
          >
            <span>Explore All Routes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INTERCITY_ROUTES.map((route) => {
            const waText = encodeURIComponent(
              `Hello Nepal On Wheel, I'd like to book an intercity car from ${route.from} to ${route.to} (${route.price}).`
            );

            return (
              <div
                key={`${route.from}-${route.to}`}
                className="bg-slate-50/80 hover:bg-white rounded-2xl border border-slate-200/80 hover:border-blue-200 hover:shadow-soft p-4 flex flex-col justify-between gap-4 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#EA580C] border border-blue-100">
                      {route.tag}
                    </span>
                    <span className="text-xs font-black text-slate-900">
                      From {route.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm sm:text-base font-black text-slate-900">
                    <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>{route.from}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{route.to}</span>
                  </div>

                  <div className="flex items-center gap-3 mt-2 text-[11px] font-semibold text-slate-500">
                    <span>{route.distance}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {route.duration}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => handleBookRoute(route)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Book Route</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`https://wa.me/9779815769007?text=${waText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Get WhatsApp Quote"
                    className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
