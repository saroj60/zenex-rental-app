import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight, Search, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { BLOG_CATEGORIES, getAllBlogPosts } from '../constants/blogPostsData';
import SeoHead from '../components/common/SeoHead';
import CustomerFooter from '../components/customer/CustomerFooter';
import { SITE_URL } from '../utils/seo';

const POSTS_PER_PAGE = 6;

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const allPosts = useMemo(() => getAllBlogPosts(), []);
  const categories = ['All', ...BLOG_CATEGORIES];

  const featuredPost = useMemo(
    () => allPosts.find((p) => p.featured) || allPosts[0] || null,
    [allPosts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPosts.filter((post) => {
      const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.primaryKeyword || '').toLowerCase().includes(q) ||
        (post.secondaryKeywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allPosts, selectedCategory, searchQuery]);

  const showFeaturedBanner = selectedCategory === 'All' && !searchQuery.trim() && currentPage === 1 && featuredPost;
  const gridSourcePosts = showFeaturedBanner
    ? filteredPosts.filter((p) => p.slug !== featuredPost.slug)
    : filteredPosts;

  const totalPages = Math.max(1, Math.ceil(gridSourcePosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = gridSourcePosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  );

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog & Travel Guides', item: `${SITE_URL}/blog` },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <SeoHead
        title="Nepal Car Rental Blog & Road Trip Guides | Nepal On Wheel"
        description="Practical guides on car rental in Nepal, self-drive requirements, Kathmandu to Pokhara road trips, 4WD jeep mountain tours, airport pickup tips, and vehicle selection."
        canonicalPath="/blog"
        keywords="Car Rental Nepal guide, Kathmandu to Pokhara road trip, Jeep Rental Nepal, Self Drive Car Rental Nepal, Documents required car rental Nepal"
        jsonLd={jsonLd}
        jsonLdId="blog-index-jsonld"
      />

      <section className="bg-[#071E30] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-sky-200 flex items-center gap-2">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white">Blog &amp; Guides</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Nepal Road Travel &amp; Rental Guides</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Nepal Car Rental Blog &amp; Guides
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Clear, practical answers on vehicle selection, driving requirements, highway routes, airport pickups, and rental pricing across Nepal.
          </p>

          {/* Search Input */}
          <div className="max-w-lg relative pt-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search guides (e.g. Pokhara, jeep, documents, airport)..."
              aria-label="Search blog articles"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-lg"
            />
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#EA580C] text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-[#EA580C]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Article Banner */}
        {showFeaturedBanner && (
          <article className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all grid grid-cols-1 lg:grid-cols-2">
            <Link to={`/blog/${featuredPost.slug}`} className="block h-64 lg:h-full bg-slate-100 overflow-hidden">
              <img
                src={featuredPost.image}
                alt={featuredPost.imageAlt}
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
            </Link>
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  Featured Guide
                </span>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#EA580C]">
                  {featuredPost.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="w-3 h-3" />
                  {featuredPost.readTime}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0A2A43] leading-tight">
                <Link to={`/blog/${featuredPost.slug}`} className="hover:text-[#EA580C] transition-colors">
                  {featuredPost.title}
                </Link>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {featuredPost.excerpt}
              </p>
              <Link
                to={`/blog/${featuredPost.slug}`}
                className="inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Read Featured Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        )}

        {/* Articles Grid */}
        {paginatedPosts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <h2 className="text-lg font-black text-[#0A2A43]">No matching guides found</h2>
            <p className="text-sm text-slate-500">Try clearing your search or choosing a different category.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setCurrentPage(1);
              }}
              className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-200 transition-all flex flex-col"
              >
                <Link to={`/blog/${post.slug}`} className="block h-48 bg-slate-100 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#EA580C]">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-[#0A2A43] leading-snug">
                      <Link to={`/blog/${post.slug}`} className="hover:text-[#EA580C] transition-colors">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#EA580C] hover:gap-2.5 transition-all"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav aria-label="Blog pagination" className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[#EA580C]"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => {
                  setCurrentPage(pageNum);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-9 h-9 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                  pageNum === safePage
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#EA580C]'
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[#EA580C]"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </nav>
        )}
      </main>

      <CustomerFooter />
    </div>
  );
}
