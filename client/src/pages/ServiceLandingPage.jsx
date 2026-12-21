import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Route, ArrowRight, ShieldCheck } from 'lucide-react';
import { SERVICE_LANDING_PAGES } from '../constants/serviceLandingData';
import { STATIC_VEHICLES } from '../constants/vehiclesData';
import { WHATSAPP_NUMBER } from '../utils/whatsappBooking';
import { SITE_URL } from '../utils/seo';
import { trackWhatsAppClick } from '../utils/analytics';
import SeoHead from '../components/common/SeoHead';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import VehicleCard from '../components/cars/VehicleCard';
import CustomerFooter from '../components/customer/CustomerFooter';

export default function ServiceLandingPage({ serviceKey }) {
  const data = SERVICE_LANDING_PAGES[serviceKey] || SERVICE_LANDING_PAGES['jeep-rental-nepal'];

  const vehicles =
    data.categoryFilter === 'all'
      ? STATIC_VEHICLES.slice(0, 6)
      : STATIC_VEHICLES.filter((v) =>
          (v.category || '').toLowerCase().includes(data.categoryFilter) ||
          (v.name || '').toLowerCase().includes('scorpio') ||
          (v.name || '').toLowerCase().includes('fortuner')
        ).slice(0, 6);

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Nepal On Wheel, I would like to inquire about ${data.title}.`
  )}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: data.title,
      serviceType: data.title,
      description: data.metaDescription,
      url: `${SITE_URL}${data.path}`,
      provider: {
        '@type': 'AutoRental',
        name: 'Nepal On Wheel',
        url: `${SITE_URL}/`,
        telephone: '+9779815769007',
      },
      areaServed: { '@type': 'Country', name: 'Nepal' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: data.title, item: `${SITE_URL}${data.path}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <SeoHead
        title={data.seoTitle}
        description={data.metaDescription}
        canonicalPath={data.path}
        keywords={data.keywords}
        image={data.heroImage}
        jsonLd={jsonLd}
        jsonLdId={`service-seo-${data.slug}`}
      />

      {/* Hero */}
      <section className="relative bg-[#071E30] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src={data.heroImage}
            alt={data.heroImageAlt}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071E30] via-[#071E30]/80 to-[#071E30]/55" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-orange-200 flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white">{data.title}</span>
          </nav>

          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-orange-200">
            {data.badge}
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {data.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {data.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick(`service_${data.slug}`)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow-lg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Book via WhatsApp</span>
            </a>
            <Link
              to={`/cars?rentalType=${data.filterMode}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-black shadow-lg transition-colors"
            >
              <span>Explore Vehicles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.highlights.map((h) => (
            <div key={h.title} className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-2">
              <CheckCircle2 className="w-6 h-6 text-[#EA580C]" />
              <h2 className="text-base font-black text-[#0A2A43]">{h.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{h.detail}</p>
            </div>
          ))}
        </section>

        {/* Recommended Vehicles */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0A2A43]">
                Recommended Vehicles
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Verified fleet ready for {data.title.toLowerCase()}.
              </p>
            </div>
            <Link to="/cars" className="text-xs sm:text-sm font-extrabold text-[#EA580C] hover:underline">
              View All Vehicles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                onBookNow={() => {
                  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Hello Nepal On Wheel, I'd like to inquire about ${vehicle.name} for ${data.title}.`
                  )}`;
                  trackWhatsAppClick(`service_${data.slug}_card`, vehicle.name);
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              />
            ))}
          </div>
        </section>

        {/* Popular Routes */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
          <h2 className="text-xl font-black text-[#0A2A43]">Popular Routes &amp; Coverage</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
            {data.routes.map((route) => (
              <li key={route} className="flex items-center gap-2.5">
                <Route className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>{route}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQs */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
          <h2 className="text-xl font-black text-[#0A2A43]">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {data.faqs.map((faq) => (
              <div key={faq.q} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="text-sm font-black text-[#0A2A43] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>{faq.q}</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-600 pl-6 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Links */}
        <section className="flex flex-wrap gap-2.5">
          {data.relatedLinks.map((lnk) => (
            <Link
              key={lnk.to}
              to={lnk.to}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#EA580C] hover:text-[#EA580C] text-xs font-bold text-slate-700 transition-colors"
            >
              {lnk.label}
            </Link>
          ))}
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
