import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, BookOpen, CheckCircle2, User } from 'lucide-react';
import { getAllBlogPosts, getBlogPostBySlug } from '../constants/blogPostsData';
import SeoHead from '../components/common/SeoHead';
import CustomerFooter from '../components/customer/CustomerFooter';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../utils/whatsappBooking';
import { SITE_URL } from '../utils/seo';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPostBySlug(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
        <SeoHead
          title="Guide Not Found | Nepal On Wheel Blog"
          description="The requested travel guide could not be found."
          canonicalPath="/blog"
          robots="noindex, follow"
        />
        <main className="max-w-3xl mx-auto px-4 py-20 text-center flex-1 space-y-4">
          <h1 className="text-3xl font-black text-[#0A2A43]">Guide Not Found</h1>
          <p className="text-sm text-slate-600">
            Browse all our Nepal car rental and road trip guides below.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Blog</span>
          </Link>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  const canonicalPath = `/blog/${post.slug}`;
  const relatedPosts = getAllBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Nepal On Wheel, I read "${post.title}" and would like help booking a car.`
  )}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.metaDescription,
      image: `${SITE_URL}${post.image}`,
      url: `${SITE_URL}${canonicalPath}`,
      datePublished: post.publishedDate,
      dateModified: post.updatedDate || post.publishedDate,
      author: { '@type': 'Organization', name: post.author },
      publisher: {
        '@type': 'Organization',
        name: 'Nepal On Wheel',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/cars/creta.png` },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}${canonicalPath}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <SeoHead
        title={post.seoTitle}
        description={post.metaDescription}
        canonicalPath={canonicalPath}
        keywords={post.primaryKeyword}
        image={post.image}
        type="article"
        jsonLd={jsonLd}
        jsonLdId="blog-post-jsonld"
      />

      <section className="relative bg-[#071E30] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src={post.image}
            alt={post.imageAlt}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071E30] via-[#071E30]/85 to-[#071E30]/60" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-sky-200 flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-white truncate">{post.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-sky-200">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10">
              <BookOpen className="w-3.5 h-3.5" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {post.author}
              {post.authorRole ? ` (${post.authorRole})` : ''}
            </span>
            <span className="text-sky-200/90">
              Updated {post.updatedDate || post.publishedDate}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            {post.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-10">
        {post.sections.map((section) => (
          <section key={section.heading} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-[#0A2A43]">{section.heading}</h2>
            {section.paragraphs?.map((para, idx) => (
              <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {para}
              </p>
            ))}
            {section.bullets && (
              <ul className="space-y-2.5 pt-1">
                {section.bullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#EA580C] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* FAQs */}
        {post.faqs?.length > 0 && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-[#0A2A43]">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {post.faqs.map((faq, idx) => (
                <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0A2A43] mb-1">
                    {faq.q}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Internal Links + CTA */}
        <section className="bg-[#071E30] text-white rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-black">Plan Your Rental With Nepal On Wheel</h2>
          <div className="flex flex-wrap gap-2.5">
            {post.relatedLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                {lnk.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold transition-colors"
            >
              <span>Browse Available Cars</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Book via WhatsApp</span>
            </a>
          </div>
        </section>

        {/* Related Guides */}
        <section className="space-y-4">
          <h2 className="text-xl font-black text-[#0A2A43]">More Travel Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedPosts.map((rp) => (
              <Link
                key={rp.slug}
                to={`/blog/${rp.slug}`}
                className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-blue-200 transition-all space-y-1.5"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
                  {rp.category}
                </span>
                <h3 className="text-sm font-extrabold text-[#0A2A43] leading-snug">{rp.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
