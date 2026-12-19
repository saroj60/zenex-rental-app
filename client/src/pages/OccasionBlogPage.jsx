import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Clock,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { OCCASION_BLOGS, OCCASION_IMAGES } from '../constants/occasionBlogsData';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../utils/whatsappBooking';
import { applySeo, removeSeoJsonLd, SITE_URL } from '../utils/seo';
import CustomerFooter from '../components/customer/CustomerFooter';

export default function OccasionBlogPage() {
  const { occasionId } = useParams();
  const navigate = useNavigate();

  const blog = OCCASION_BLOGS[occasionId] || OCCASION_BLOGS.wedding;
  const heroImage = OCCASION_IMAGES[blog.id] || '/occasions/wedding.png';

  useEffect(() => {
    const canonicalPath = `/occasions/${blog.id}`;
    applySeo({
      title: blog.seoTitle,
      description: blog.metaDescription,
      canonicalPath,
      image: heroImage,
      type: 'article',
      jsonLdId: 'occasion-blog-jsonld',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: blog.title,
          description: blog.metaDescription,
          image: `${SITE_URL}${heroImage}`,
          url: `${SITE_URL}${canonicalPath}`,
          author: { '@type': 'Organization', name: 'Nepal On Wheel' },
          publisher: { '@type': 'Organization', name: 'Nepal On Wheel' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Occasions', item: `${SITE_URL}/cars` },
            { '@type': 'ListItem', position: 3, name: blog.title, item: `${SITE_URL}${canonicalPath}` },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: blog.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    });

    window.scrollTo(0, 0);
    return () => {
      removeSeoJsonLd('occasion-blog-jsonld');
    };
  }, [blog, heroImage]);

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Nepal On Wheel, I read your guide on "${blog.title}" and would like to book a car.`
  )}`;

  const otherBlogs = Object.values(OCCASION_BLOGS)
    .filter((b) => b.id !== blog.id)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      {/* Article Hero */}
      <section className="relative bg-[#071E30] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <img
            src={heroImage}
            alt={blog.title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071E30] via-[#071E30]/80 to-[#071E30]/50" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10 space-y-4">
          <Link
            to="/#occasions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Occasions</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-sky-200">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              Nepal On Wheel Travel &amp; Rental Guide
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {blog.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/cars?occasion=${blog.id}`)}
              className="px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-black shadow-lg flex items-center gap-2 transition-all cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>Browse Matching Vehicles</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-lg flex items-center gap-2 transition-all"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Book via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Blog Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <article className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6">
          <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-slate-100">
            <img
              src={heroImage}
              alt={blog.title}
              className="w-full h-full object-cover object-center"
            />
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
            {blog.intro}
          </p>

          {blog.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2">
              <h2 className="text-lg sm:text-xl font-black text-[#0A2A43]">
                {sec.heading}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
            </div>
          ))}

          {/* Recommended Fleet */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#EA580C]">
              Recommended Nepal On Wheel Fleet
            </h3>
            <div className="flex flex-wrap gap-2">
              {blog.recommendedFleet.map((car) => (
                <button
                  key={car}
                  type="button"
                  onClick={() => navigate(`/cars?occasion=${blog.id}`)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-xs font-bold text-slate-800 hover:text-[#EA580C] transition-colors cursor-pointer"
                >
                  {car}
                </button>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-lg font-black text-[#0A2A43]">
              Frequently Asked Questions
            </h2>
            {blog.faqs.map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
              >
                <p className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{faq.q}</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-600 pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Related Guides */}
        <section className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
            More Car Rental Guides in Nepal
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {otherBlogs.map((item) => (
              <Link
                key={item.id}
                to={`/occasions/${item.id}`}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#EA580C] flex items-center justify-between gap-3 transition-colors"
              >
                <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                  {item.title}
                </span>
                <ArrowRight className="w-4 h-4 text-[#EA580C] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
