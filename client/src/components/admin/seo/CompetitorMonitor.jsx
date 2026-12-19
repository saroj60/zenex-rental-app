import React, { useState } from 'react';
import { Globe, Plus, Trash2, Pencil, Download, ExternalLink, X } from 'lucide-react';

const STORAGE_KEY = 'now_competitor_monitor_v1';

const DEFAULT_COMPETITORS = [
  {
    id: 'comp-spark',
    name: 'Spark Car',
    url: 'https://sparkcar.org/',
    targetKeywords: 'Car Rental Nepal, Car Rental Kathmandu, App-based car rental',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed in SERP for Car Rental Nepal / Kathmandu',
    researchDate: '2026-12-19',
    notes: 'App-based local rental platform in Kathmandu.',
  },
  {
    id: 'comp-sajilo',
    name: 'Sajilo Rental',
    url: 'https://sajilorental.com/',
    targetKeywords: 'Car Rental Nepal, Jeep Rental Nepal',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed in SERP for Car Rental Nepal & Jeep Rental Nepal',
    researchDate: '2026-12-19',
    notes: 'Local multi-city vehicle rental platform.',
  },
  {
    id: 'comp-nvr',
    name: 'Nepal Vehicle Rental',
    url: 'https://nepalvehiclerental.com/',
    targetKeywords: 'Car Rental Kathmandu, Airport Transfer Kathmandu, Tourist Vehicle Rental Nepal',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed across rental, jeep, and airport transfer queries',
    researchDate: '2026-12-19',
    notes: 'Strong route/rate guide content for tourists.',
  },
  {
    id: 'comp-vhn',
    name: 'Vehicle Hiring Nepal',
    url: 'https://vehiclehiringnepal.com/',
    targetKeywords: 'Jeep Rental Nepal, Tourist Vehicle Rental Nepal, Airport Transfer Kathmandu',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed for jeep hire & trailhead transfers (Manthali, Besisahar)',
    researchDate: '2026-12-19',
    notes: 'Covers trekking trailhead & 4WD pricing tables.',
  },
  {
    id: 'comp-sasto',
    name: 'Sasto Rental',
    url: 'https://sastorental.com/',
    targetKeywords: 'Car Rental Kathmandu, SUV & Bus rental Nepal',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed for Car Rental Kathmandu & group vehicles',
    researchDate: '2026-12-19',
    notes: 'Focuses on cars, SUVs, and buses across cities.',
  },
  {
    id: 'comp-selfdrive',
    name: 'Self Drive Nepal',
    url: 'https://selfdrivenepal.com/',
    targetKeywords: 'Self Drive Car Rental Nepal',
    recordedPosition: 'Manual check required',
    newContent: '',
    observedChanges: 'Observed for Self Drive Car Rental Nepal',
    researchDate: '2026-12-19',
    notes: 'Dedicated self-drive niche competitor.',
  },
];

const EMPTY_FORM = {
  name: '',
  url: '',
  targetKeywords: '',
  recordedPosition: '',
  newContent: '',
  observedChanges: '',
  researchDate: new Date().toISOString().slice(0, 10),
  notes: '',
};

function loadCompetitors() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_COMPETITORS;
}

export default function CompetitorMonitor() {
  const [items, setItems] = useState(loadCompetitors);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const persist = (next) => {
    setItems(next);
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

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...EMPTY_FORM, ...item });
    setShowForm(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingId) {
      persist(items.map((c) => (c.id === editingId ? { ...form, id: editingId } : c)));
    } else {
      persist([{ ...form, id: `comp-${Date.now()}` }, ...items]);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Remove this competitor entry?')) return;
    persist(items.filter((c) => c.id !== id));
  };

  const exportCsv = () => {
    const headers = [
      'Competitor',
      'URL',
      'Target Keywords',
      'Recorded Position',
      'New Content',
      'Observed SEO Changes',
      'Research Date',
      'Notes',
    ];
    const rows = items.map((c) => [
      c.name,
      c.url,
      c.targetKeywords,
      c.recordedPosition,
      c.newContent,
      c.observedChanges,
      c.researchDate,
      c.notes,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nepal-on-wheel-competitors.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Competitor SEO Monitor</h2>
            <p className="text-xs text-slate-500">
              {items.length} tracked Nepal competitors • manual research log (not a live rank tracker)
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
            Add Competitor
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3.5">Competitor</th>
                <th className="px-3 py-3.5">Target Keywords</th>
                <th className="px-3 py-3.5">Recorded Position</th>
                <th className="px-3 py-3.5">Observed Changes / Content</th>
                <th className="px-3 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((c) => (
                <tr key={c.id} className="align-top hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{c.name}</div>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#EA580C] hover:underline inline-flex items-center gap-1"
                    >
                      {c.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {c.notes && <div className="text-[11px] text-slate-500 mt-1">{c.notes}</div>}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700 max-w-xs">{c.targetKeywords}</td>
                  <td className="px-3 py-3.5 text-slate-500">{c.recordedPosition || '—'}</td>
                  <td className="px-3 py-3.5 text-slate-600 max-w-xs">
                    {c.observedChanges && <div>{c.observedChanges}</div>}
                    {c.newContent && <div className="text-[#EA580C] mt-0.5">{c.newContent}</div>}
                  </td>
                  <td className="px-3 py-3.5 text-slate-500 whitespace-nowrap">{c.researchDate}</td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        title="Edit"
                        className="p-1.5 rounded-lg border border-slate-200 text-[#EA580C] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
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
          <form onSubmit={handleSave} className="bg-white rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                {editingId ? 'Edit Competitor' : 'Add Competitor'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Competitor Name *</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Website URL *</span>
                <input required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Target Keywords</span>
                <input value={form.targetKeywords} onChange={(e) => setForm({ ...form, targetKeywords: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Recorded Position</span>
                <input value={form.recordedPosition} onChange={(e) => setForm({ ...form, recordedPosition: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Research Date</span>
                <input type="date" value={form.researchDate} onChange={(e) => setForm({ ...form, researchDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">New Content Published</span>
                <input value={form.newContent} onChange={(e) => setForm({ ...form, newContent: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Observed SEO Changes</span>
                <textarea rows={2} value={form.observedChanges} onChange={(e) => setForm({ ...form, observedChanges: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Notes</span>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold cursor-pointer">Save Competitor</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
