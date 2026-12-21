import React from 'react';
import { Link } from 'react-router-dom';
import {
  KeyRound,
  Mountain,
  Crown,
  UserCheck,
  PlaneLanding,
  Route,
  ArrowRight,
} from 'lucide-react';

const RENTAL_CATEGORIES = [
  {
    title: 'Self Drive Cars',
    description: 'Flexible hatchbacks, sedans, and EVs for independent city and valley driving.',
    to: '/self-drive-car-rental-nepal',
    icon: KeyRound,
    badge: 'Popular',
  },
  {
    title: 'SUV & 4WD Jeep',
    description: 'High-clearance Scorpios, Cretas, and Fortuners built for hills and Mustang routes.',
    to: '/jeep-rental-nepal',
    icon: Mountain,
    badge: '4x4 Ready',
  },
  {
    title: 'Luxury Vehicles',
    description: 'Premium SUVs and modern EVs for weddings, VIP guests, and executive travel.',
    to: '/cars?category=premium',
    icon: Crown,
    badge: 'Executive',
  },
  {
    title: 'Chauffeur-Driven Cars',
    description: 'Relax with experienced local drivers familiar with highways and mountain roads.',
    to: '/cars?rentalType=with_driver',
    icon: UserCheck,
    badge: 'Stress-Free',
  },
  {
    title: 'Airport Transfers',
    description: '24/7 private pickup and drop-off at Tribhuvan International Airport (TIA).',
    to: '/airport-transfer-kathmandu',
    icon: PlaneLanding,
    badge: '24/7 TIA',
  },
  {
    title: 'Long-Distance Rentals',
    description: 'One-way and round-trip rides connecting Kathmandu, Pokhara, Chitwan, and more.',
    to: '/cars?trip=intercity',
    icon: Route,
    badge: 'Intercity',
  },
];

export default function RentalCategoriesSection() {
  return (
    <section id="categories" className="py-16 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] text-xs font-black uppercase tracking-wider">
              Rental Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0A2A43] tracking-tight">
              Choose the Right Ride for Every Journey
            </h2>
            <p className="text-sm text-slate-500 font-medium max-w-xl">
              From city EVs and self-drive hatchbacks to rugged 4WD jeeps and airport shuttles across Nepal.
            </p>
          </div>
          <Link
            to="/cars"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#EA580C] hover:text-[#C2410C] transition-colors shrink-0"
          >
            <span>View Full Fleet</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {RENTAL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                to={cat.to}
                className="group bg-[#F5F8FC] hover:bg-white rounded-3xl p-6 border border-slate-200/80 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-600/5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[#0A2A43] group-hover:bg-[#EA580C] text-white flex items-center justify-center transition-colors shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-600">
                      {cat.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-[#0A2A43] group-hover:text-[#EA580C] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#EA580C] group-hover:gap-2.5 transition-all">
                  <span>Browse {cat.title}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
