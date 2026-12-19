import React, { useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Car,
  UserCheck,
  ShieldCheck,
  ArrowRight,
  Route,
  CheckCircle2,
} from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { useBooking } from '../context/BookingContext';
import { getCityFromSlug, SEO_CITY_SLUGS } from '../constants/nepalCities';
import { getLocalCityContent } from '../constants/localSeoData';
import { STATIC_VEHICLES } from '../constants/vehiclesData';
import { WHATSAPP_NUMBER } from '../utils/whatsappBooking';
import { applySeo, removeSeoJsonLd, SITE_URL } from '../utils/seo';
import VehicleCard from '../components/cars/VehicleCard';
import CustomerFooter from '../components/customer/CustomerFooter';

export default function CityRentalPage() {
  const { citySlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { setPickupLocation, setRentalType } = useBooking();

  const resolvedSlug =
    citySlug || location.pathname.replace(/^\/car-rental-/, '').replace(/\/$/, '');
  const cityName = getCityFromSlug(resolvedSlug);
  const shortCity = cityName.split('(')[0].trim();
  const localContent = getLocalCityContent(resolvedSlug);

  const cityFaqs = localContent?.faqs || [
    {
      q: `How much does car rental in ${shortCity} cost per day?`,
      a: `Hatchbacks in ${shortCity} start from NPR 3,800/day, SUVs from NPR 7,000/day, and 4x4 vehicles for mountain routes from NPR 9,000/day.`,
    },
    {
      q: `Can I book both Self Drive and With Driver in ${shortCity}?`,
      a: `Yes, Nepal On Wheel offers both Self Drive and With Driver options as well as one-way intercity drops from ${shortCity} to major Nepal cities.`,
    },
  ];

  // Dynamic SEO title, meta description, canonical, OG/Twitter, and JSON-LD Schema
  useEffect(() => {
    const title =
      localContent?.seoTitle ||
      `Car Rental in ${shortCity}, Nepal | Self Drive, SUV & With Driver — Nepal On Wheel`;
    const description =
      localContent?.seoDescription ||
      `Rent a car in ${cityName}, Nepal. Affordable self-drive cars, jeep & 4WD SUV rental, and car rental with driver from NPR 3,800/day. Instant booking with Nepal On Wheel.`;
    const keywords =
      localContent?.keywords ||
      `Car Rental in ${shortCity}, Self Drive Car Rental ${shortCity}, SUV Rental ${shortCity}, Jeep Rental Nepal, Car Rental with Driver Nepal`;
    const canonicalPath = `/car-rental-${resolvedSlug.toLowerCase()}`;

    applySeo({
      title,
      description,
      canonicalPath,
      keywords,
      jsonLdId: 'city-seo-jsonld',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'AutoRental',
          name: `Nepal On Wheel — Car Rental in ${shortCity}`,
          url: `${SITE_URL}${canonicalPath}`,
          description,
          areaServed: {
            '@type': 'City',
            name: shortCity,
            containedInPlace: { '@type': 'Country', name: 'Nepal' },
          },
          telephone: '+9779815769007',
          priceRange: 'NPR 3,800 - NPR 16,500',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          serviceType: `Car Rental in ${shortCity}`,
          name: `Car Rental, Self Drive & Chauffeur Service in ${shortCity}`,
          provider: {
            '@type': 'AutoRental',
            name: 'Nepal On Wheel',
            url: `${SITE_URL}/`,
          },
          areaServed: {
            '@type': 'City',
            name: shortCity,
            containedInPlace: { '@type': 'Country', name: 'Nepal' },
          },
          description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Cars', item: `${SITE_URL}/cars` },
            { '@type': 'ListItem', position: 3, name: `Car Rental in ${shortCity}`, item: `${SITE_URL}${canonicalPath}` },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: cityFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        },
      ],
    });

    window.scrollTo(0, 0);
    return () => {
      removeSeoJsonLd('city-seo-jsonld');
    };
  }, [cityName, shortCity, resolvedSlug]);

  const handleBrowseCityCars = (mode) => {
    setPickupLocation(cityName);
    if (mode) setRentalType(mode);
    navigate('/cars');
  };

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Nepal On Wheel, I would like to rent a car in ${cityName}.`
  )}`;

  const otherCities = Object.entries(SEO_CITY_SLUGS)
    .filter(([slug]) => slug !== (resolvedSlug || '').toLowerCase())
    .slice(0, 8);

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      {/* City SEO Hero */}
      <section className="bg-gradient-to-br from-[#071E30] via-[#0A2A43] to-[#EA580C] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-sky-200 flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link to="/cars" className="hover:text-white transition-colors">Cars</Link>
            <span>/</span>
            <span className="text-white">Car Rental in {shortCity}</span>
          </nav>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-sky-200">
            <MapPin className="w-3.5 h-3.5 text-sky-400" />
            <span>{cityName}, Nepal</span>
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Car Rental in {shortCity}, Nepal
          </h1>

          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {localContent?.intro || (
              <>
                Book insured hatchbacks, sedans, EVs, and 4x4 SUVs in {shortCity}. Choose{' '}
                <strong>Self Drive</strong> or <strong>With Driver</strong> for local or intercity trips with transparent NPR pricing.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleBrowseCityCars('with_driver')}
              className="px-6 py-3 rounded-xl bg-white text-[#EA580C] hover:bg-blue-50 text-xs sm:text-sm font-black shadow-lg flex items-center gap-2 transition-all cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>Browse Cars in {shortCity}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-lg flex items-center gap-2 transition-all"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Book via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Highlights & Options */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => handleBrowseCityCars('self_drive')}
            className="text-left bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-blue-300 shadow-soft transition-all cursor-pointer"
          >
            <Car className="w-6 h-6 text-[#EA580C] mb-3" />
            <h2 className="text-base font-black text-slate-900">Self Drive in {shortCity}</h2>
            <p className="text-xs text-slate-500 mt-1">
              Drive at your own pace with full insurance and 24/7 roadside support.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleBrowseCityCars('with_driver')}
            className="text-left bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-blue-300 shadow-soft transition-all cursor-pointer"
          >
            <UserCheck className="w-6 h-6 text-emerald-600 mb-3" />
            <h2 className="text-base font-black text-slate-900">With Driver</h2>
            <p className="text-xs text-slate-500 mt-1">
              Experienced local drivers familiar with {shortCity} and Nepal mountain highways.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/cars?trip=intercity')}
            className="text-left bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-blue-300 shadow-soft transition-all cursor-pointer"
          >
            <Route className="w-6 h-6 text-amber-600 mb-3" />
            <h2 className="text-base font-black text-slate-900">Intercity Drops</h2>
            <p className="text-xs text-slate-500 mt-1">
              One-way or round-trip transfers from {shortCity} to Kathmandu, Pokhara, Chitwan &amp; more.
            </p>
          </button>
        </div>

        {/* All Available Vehicles in City */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0A2A43] tracking-tight">
                Available Vehicles in {shortCity}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                All {STATIC_VEHICLES.length} vehicles ready for pickup or chauffeur delivery in {shortCity}.
              </p>
            </div>
            <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-bold text-slate-700 shadow-2xs">
              <span className="font-black text-[#EA580C]">{STATIC_VEHICLES.length}</span> Vehicles Available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STATIC_VEHICLES.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                onBookNow={(selected) => {
                  setPickupLocation(cityName);
                  navigate(`/checkout/${selected._id}`);
                }}
              />
            ))}
          </div>
        </section>

        {/* Unique Local Pickup Zones, Routes & Driving Tips */}
        {localContent && (
          <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-[#0A2A43]">
                Popular Pickup Areas in {shortCity}
              </h2>
              <div className="flex flex-wrap gap-2">
                {localContent.pickupZones.map((zone) => (
                  <span
                    key={zone}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#EA580C] text-xs font-bold"
                  >
                    {zone}
                  </span>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
                <strong>Local tip:</strong> {localContent.localTip}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-[#0A2A43]">
                Top Routes From {shortCity}
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {localContent.popularRoutes.map((route) => (
                  <li key={route} className="flex items-start gap-2">
                    <Route className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <span>{route}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  to="/occasions/airport-transfer"
                  className="text-xs font-bold text-[#EA580C] hover:underline"
                >
                  Airport Transfer Guide →
                </Link>
                <Link
                  to="/blog"
                  className="text-xs font-bold text-[#EA580C] hover:underline"
                >
                  Nepal Road Trip Guides →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* City FAQs */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-black text-slate-900">
            Frequently Asked Questions — {shortCity} Car Rental
          </h2>
          <div className="space-y-3 text-xs sm:text-sm text-slate-600">
            {cityFaqs.map((faq, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="font-black text-slate-900 flex items-center gap-2">
                  {idx === 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[#EA580C] shrink-0" />
                  )}
                  {faq.q}
                </p>
                <p className="mt-1 pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal SEO Links to Other Cities */}
        <section className="space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
            Car Rental in Other Nepal Cities
          </h3>
          <div className="flex flex-wrap gap-2">
            {otherCities.map(([slug, label]) => (
              <Link
                key={slug}
                to={`/car-rental-${slug}`}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#EA580C] hover:text-[#EA580C] text-xs font-bold text-slate-700 transition-colors"
              >
                Car Rental in {label.split('(')[0].trim()}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
