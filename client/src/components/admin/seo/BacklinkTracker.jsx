import React, { useState } from 'react';
import { Link2, Plus, Trash2, Download, Pencil, X, ExternalLink } from 'lucide-react';

const STORAGE_KEY = 'now_backlink_tracker_v1';

const OUTREACH_STATUSES = ['Prospect', 'Contacted', 'Follow-Up Sent', 'Approved', 'Declined'];
const LINK_STATUSES = ['Pending', 'Live', 'Lost', 'Broken'];
const BACKLINK_TYPES = ['Directory / Citation', 'Guest Post', 'Partner Page', 'Resource Link', 'Digital PR / Mention'];

const DEFAULT_RECORDS = [
  {
    id: 'seed-1',
    websiteName: 'Google Business Profile',
    websiteUrl: 'https://business.google.com/',
    contactPerson: 'Self-serve',
    outreachDate: '',
    outreachStatus: 'Prospect',
    backlinkUrl: '',
    backlinkType: 'Directory / Citation',
    followUpDate: '',
    linkStatus: 'Pending',
  },
  {
    id: 'seed-2',
    websiteName: 'Bing Places for Business',
    websiteUrl: 'https://www.bingplaces.com/',
    contactPerson: 'Self-serve',
    outreachDate: '',
    outreachStatus: 'Prospect',
    backlinkUrl: '',
    backlinkType: 'Directory / Citation',
    followUpDate: '',
    linkStatus: 'Pending',
  },
  {
    id: 'seed-3',
    websiteName: 'Nepal Tourism Board (verify eligibility)',
    websiteUrl: 'https://ntb.gov.np/',
    contactPerson: '',
    outreachDate: '',
    outreachStatus: 'Prospect',
    backlinkUrl: '',
    backlinkType: 'Partner Page',
    followUpDate: '',
    linkStatus: 'Pending',
  },
];

const EMPTY_FORM = {
  websiteName: '',
  websiteUrl: '',
  contactPerson: '',
  outreachDate: '',
  outreachStatus: 'Prospect',
  backlinkUrl: '',
  backlinkType: 'Guest Post',
  followUpDate: '',
  linkStatus: 'Pending',
};

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_RECORDS;
}

export default function BacklinkTracker() {
  const [records, setRecords] = useState(loadRecords);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const persist = (next) => {
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (rec) => {
    setEditingId(rec.id);
    setForm({ ...EMPTY_FORM, ...rec });
    setShowForm(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingId) {
      persist(records.map((r) => (r.id === editingId ? { ...form, id: editingId } : r)));
    } else {
      persist([{ ...form, id: `bl-${Date.now()}` }, ...records]);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Remove this backlink record?')) return;
    persist(records.filter((r) => r.id !== id));
  };

  const exportCsv = () => {
    const headers = [
      'Website Name',
      'Website URL',
      'Contact Person',
      'Outreach Date',
      'Outreach Status',
      'Backlink URL',
      'Backlink Type',
      'Follow-Up Date',
      'Link Status',
    ];
    const rows = records.map((r) => [
      r.websiteName,
      r.websiteUrl,
      r.contactPerson,
      r.outreachDate,
      r.outreachStatus,
      r.backlinkUrl,
      r.backlinkType,
      r.followUpDate,
      r.linkStatus,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nepal-on-wheel-backlink-tracker.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const liveCount = records.filter((r) => r.linkStatus === 'Live').length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Backlink &amp; Outreach Tracker</h2>
            <p className="text-xs text-slate-500">
              {records.length} tracked opportunities • {liveCount} verified live links (saved in browser local storage)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Opportunity
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3.5">Website</th>
                <th className="px-3 py-3.5">Contact</th>
                <th className="px-3 py-3.5">Type</th>
                <th className="px-3 py-3.5">Outreach</th>
                <th className="px-3 py-3.5">Follow-Up</th>
                <th className="px-3 py-3.5">Link Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{r.websiteName}</div>
                    <a
                      href={r.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#EA580C] hover:underline inline-flex items-center gap-1"
                    >
                      {r.websiteUrl}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="px-3 py-3.5 text-slate-600">{r.contactPerson || '—'}</td>
                  <td className="px-3 py-3.5 text-slate-600">{r.backlinkType}</td>
                  <td className="px-3 py-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#EA580C] font-bold">
                      {r.outreachStatus}
                    </span>
                    {r.outreachDate && (
                      <div className="text-[10px] text-slate-400 mt-0.5">{r.outreachDate}</div>
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-slate-600">{r.followUpDate || '—'}</td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        r.linkStatus === 'Live'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.linkStatus === 'Lost' || r.linkStatus === 'Broken'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {r.linkStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        title="Edit"
                        className="p-1.5 rounded-lg border border-slate-200 text-[#EA580C] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        title="Delete"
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

      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                {editingId ? 'Edit Opportunity' : 'Add Backlink Opportunity'}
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
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Website Name *</span>
                <input
                  required
                  value={form.websiteName}
                  onChange={(e) => setForm({ ...form, websiteName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Website URL *</span>
                <input
                  required
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Contact Person / Email</span>
                <input
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Backlink Type</span>
                <select
                  value={form.backlinkType}
                  onChange={(e) => setForm({ ...form, backlinkType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {BACKLINK_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Outreach Date</span>
                <input
                  type="date"
                  value={form.outreachDate}
                  onChange={(e) => setForm({ ...form, outreachDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Outreach Status</span>
                <select
                  value={form.outreachStatus}
                  onChange={(e) => setForm({ ...form, outreachStatus: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {OUTREACH_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Follow-Up Date</span>
                <input
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Link Status</span>
                <select
                  value={form.linkStatus}
                  onChange={(e) => setForm({ ...form, linkStatus: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {LINK_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Live Backlink URL (only once verified)</span>
                <input
                  type="url"
                  value={form.backlinkUrl}
                  onChange={(e) => setForm({ ...form, backlinkUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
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
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
