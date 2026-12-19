import React from 'react';
import { MapPin, Clock, ArrowRight } from 'lucide-react';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';

export default function VehicleRoutesCard({ vehicle }) {
  const routes = vehicle?.routesPricing;
  if (!routes || routes.length === 0) return null;

  const handleBookRoute = (item) => {
    const message = [
      `Hello Nepal On Wheel! I'd like to book *${vehicle.name}* for the following route:`,
      `• Route: ${item.route}`,
      `• Duration: ${item.duration}`,
      `• Package Price: Rs. ${item.price.toLocaleString()}`,
    ].join('\n');

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 border border-slate-200/80 shadow-soft space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-black text-[#0A2A43]">
            {vehicle.name} — Pricing &amp; Routes
          </h3>
          <p className="text-xs text-slate-500 font-semibold">
            Fixed package rates for popular sightseeing, pilgrimage, and intercity routes
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#EA580C] text-xs font-bold border border-blue-100 self-start sm:self-auto">
          <MapPin className="w-3.5 h-3.5" />
          {routes.length} Routes Available
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {routes.map((item, idx) => (
          <div
            key={`${item.route}-${item.duration}-${idx}`}
            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-colors"
          >
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#0A2A43]">{item.route}</div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>{item.duration}</span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <div className="text-left sm:text-right">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Price
                </div>
                <div className="text-base font-black text-[#0A2A43]">
                  Rs. {item.price.toLocaleString()}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBookRoute(item)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#0544A5] text-white text-xs font-black shadow-xs transition-all cursor-pointer"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>Book</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
