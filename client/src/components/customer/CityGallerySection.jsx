import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { FEATURED_NEPAL_CITIES } from '../../constants/cityShowcaseData';
import { useBooking } from '../../context/BookingContext';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';

export default function CityGallerySection() {
  const navigate = useNavigate();
  const { setPickupLocation } = useBooking();

  const handleExploreCity = (city) => {
    setPickupLocation(city.name);
    navigate(`/car-rental-${city.slug}`);
  };

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0755C9] border border-blue-200 text-[11px] font-black uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            Cities We Serve Across Nepal
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#10243A] tracking-tight">
            Explore Nepal City by City
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            Pick up or drop off a car in Nepal&apos;s top destinations—from Himalayan ridges to Terai cultural hubs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {FEATURED_NEPAL_CITIES.map((city) => {
            const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello Nepal On Wheel, I would like to book a car in ${city.name}.`
            )}`;

            return (
              <div
                key={city.slug}
                onClick={() => handleExploreCity(city)}
                className="group bg-[#F5F8FC] hover:bg-white rounded-3xl border border-slate-200/80 hover:border-blue-200 shadow-xs hover:shadow-elevated transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    <img
                      src={city.image}
                      alt={`${city.title} — Car Rental in ${city.name}, Nepal`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                      <span className="text-base font-black tracking-tight flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                        {city.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-bold">
                        {city.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-2">
                    <h3 className="text-sm sm:text-base font-black text-[#10243A] group-hover:text-[#0755C9] transition-colors leading-snug">
                      {city.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {city.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0755C9] inline-flex items-center gap-1">
                    <span>Cars in {city.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title={`WhatsApp for ${city.name}`}
                    className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xs transition-colors shrink-0"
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
