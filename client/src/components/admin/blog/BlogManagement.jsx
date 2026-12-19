import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  RotateCcw,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  getAllBlogPosts,
  saveBlogPosts,
  resetBlogPosts,
} from '../../../constants/blogPostsData';

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: BLOG_CATEGORIES[0],
  seoTitle: '',
  metaDescription: '',
  primaryKeyword: '',
  excerpt: '',
  bodyText: '',
  image: '/cars/creta.png',
  imageAlt: '',
  author: 'Nepal On Wheel Editorial Team',
  authorRole: 'Fleet & Operations Desk',
  readTime: '4 min read',
  featured: false,
  published: true,
};

function toSlug(text = '') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function BlogManagement() {
  const [posts, setPosts] = useState(() => getAllBlogPosts({ includeUnpublished: true }));
  const [editingSlug, setEditingSlug] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const persist = (nextPosts) => {
    setPosts(nextPosts);
    saveBlogPosts(nextPosts);
  };

  const openCreate = () => {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (post) => {
    setEditingSlug(post.slug);
    const bodyText = (post.sections || [])
      .map((s) => `## ${s.heading}\n${(s.paragraphs || []).join('\n')}${s.bullets ? '\n' + s.bullets.map((b) => `- ${b}`).join('\n') : ''}`)
      .join('\n\n');
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || BLOG_CATEGORIES[0],
      seoTitle: post.seoTitle || '',
      metaDescription: post.metaDescription || '',
      primaryKeyword: post.primaryKeyword || '',
      excerpt: post.excerpt || '',
      bodyText,
      image: post.image || '/cars/creta.png',
      imageAlt: post.imageAlt || '',
      author: post.author || 'Nepal On Wheel Editorial Team',
      authorRole: post.authorRole || 'Fleet & Operations Desk',
      readTime: post.readTime || '4 min read',
      featured: Boolean(post.featured),
      published: post.published !== false,
    });
    setShowForm(true);
  };

  const parseBodyToSections = (bodyText) => {
    const blocks = (bodyText || '')
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);
    if (blocks.length === 0) {
      return [{ heading: 'Overview', paragraphs: [form.excerpt || form.title] }];
    }
    return blocks.map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      let heading = 'Details';
      const rest = [];
      lines.forEach((line) => {
        if (line.startsWith('## ')) heading = line.slice(3).trim();
        else rest.push(line);
      });
      const bullets = rest.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
      const paragraphs = rest.filter((l) => !l.startsWith('- '));
      return {
        heading,
        ...(paragraphs.length ? { paragraphs } : {}),
        ...(bullets.length ? { bullets } : {}),
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const cleanSlug = toSlug(form.slug || form.title) || `post-${Date.now()}`;
    const existing = posts.find((p) => p.slug === editingSlug);

    const record = {
      ...(existing || {}),
      slug: cleanSlug,
      title: form.title.trim(),
      seoTitle: (form.seoTitle || `${form.title.trim()} — Nepal On Wheel`).trim(),
      metaDescription: (form.metaDescription || form.excerpt).trim(),
      primaryKeyword: form.primaryKeyword.trim(),
      category: form.category,
      excerpt: form.excerpt.trim(),
      image: form.image.trim() || '/cars/creta.png',
      imageAlt: (form.imageAlt || form.title).trim(),
      author: form.author.trim() || 'Nepal On Wheel Editorial Team',
      authorRole: form.authorRole.trim(),
      readTime: form.readTime.trim() || '4 min read',
      featured: Boolean(form.featured),
      published: Boolean(form.published),
      publishedDate: existing?.publishedDate || today,
      updatedDate: today,
      sections: parseBodyToSections(form.bodyText),
      relatedLinks: existing?.relatedLinks || [
        { label: 'Explore Fleet', to: '/cars' },
        { label: 'Car Rental in Kathmandu', to: '/car-rental-kathmandu' },
      ],
      faqs: existing?.faqs || [],
    };

    const next = editingSlug
      ? posts.map((p) => (p.slug === editingSlug ? record : p))
      : [record, ...posts];

    persist(next);
    setShowForm(false);
    setEditingSlug(null);
  };

  const togglePublish = (slug) => {
    persist(posts.map((p) => (p.slug === slug ? { ...p, published: p.published === false } : p)));
  };

  const toggleFeatured = (slug) => {
    persist(posts.map((p) => (p.slug === slug ? { ...p, featured: !p.featured } : p)));
  };

  const handleDelete = (slug) => {
    if (!window.confirm('Delete this blog article?')) return;
    persist(posts.filter((p) => p.slug !== slug));
  };

  const handleReset = () => {
    if (!window.confirm('Reset blog articles back to the 12 default guides?')) return;
    resetBlogPosts();
    setPosts(getAllBlogPosts({ includeUnpublished: true }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#EA580C] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Blog &amp; Content SEO Manager</h2>
            <p className="text-xs text-slate-500">
              {posts.length} articles • {posts.filter((p) => p.published !== false).length} published (saved in browser local storage)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Article
          </button>
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-5 py-3.5">Article</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.map((post) => (
                <tr key={post.slug} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-900">{post.title}</div>
                    <div className="text-[11px] text-slate-400 font-mono">/blog/{post.slug}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#EA580C] font-bold">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        post.published !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {post.published !== false ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-500">{post.updatedDate || post.publishedDate}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        title="Toggle Featured"
                        onClick={() => toggleFeatured(post.slug)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          post.featured
                            ? 'bg-amber-50 border-amber-200 text-amber-600'
                            : 'border-slate-200 text-slate-400 hover:text-amber-600'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={post.published !== false ? 'Unpublish' : 'Publish'}
                        onClick={() => togglePublish(post.slug)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        {post.published !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Article"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => openEdit(post)}
                        className="p-1.5 rounded-lg border border-slate-200 text-[#EA580C] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => handleDelete(post.slug)}
                        className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl w-full max-w-2xl p-6 space-y-4 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                {editingSlug ? 'Edit Article' : 'Create New Article'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Title *</span>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">URL Slug</span>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">SEO Title</span>
                <input
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Meta Description</span>
                <textarea
                  rows={2}
                  value={form.metaDescription}
                  onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Primary Keyword</span>
                <input
                  value={form.primaryKeyword}
                  onChange={(e) => setForm({ ...form, primaryKeyword: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Featured Image URL</span>
                <input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Image ALT Text</span>
                <input
                  value={form.imageAlt}
                  onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Author</span>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Excerpt *</span>
                <textarea
                  required
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Body (use &quot;## Heading&quot; and &quot;- bullet&quot;, blank line between sections)</span>
                <textarea
                  rows={6}
                  value={form.bodyText}
                  onChange={(e) => setForm({ ...form, bodyText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </label>

              <label className="inline-flex items-center gap-2 font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured Article
              </label>

              <label className="inline-flex items-center gap-2 font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
              >
                Save Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
