import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
} from 'lucide-react';
import { getEnquiries } from '../../../utils/enquiriesStore';
import { getAllBlogPosts } from '../../../constants/blogPostsData';

const PLAN_KEY = 'now_90day_seo_plan_v1';
const REPORTS_KEY = 'now_monthly_seo_reports_v1';

const DEFAULT_TASKS = [
  // Month 1: Technical Foundation
  { id: 'm1-1', month: 'Month 1: Technical Foundation', title: 'Unify NAP address & landline across Contact, Homepage & Footer', priority: 'Critical', done: false, owner: 'Admin', completedDate: '' },
  { id: 'm1-2', month: 'Month 1: Technical Foundation', title: 'Verify https://nepalonwheel.com in Google Search Console & submit sitemap.xml', priority: 'Critical', done: false, owner: 'Admin', completedDate: '' },
  { id: 'm1-3', month: 'Month 1: Technical Foundation', title: 'Configure GA4 (VITE_GA_MEASUREMENT_ID) & backend GSC/GA4 API keys', priority: 'High', done: false, owner: 'Developer', completedDate: '' },
  { id: 'm1-4', month: 'Month 1: Technical Foundation', title: 'Compress 22 oversized images (>300 KB) to WebP/AVIF', priority: 'High', done: false, owner: 'Developer', completedDate: '' },
  { id: 'm1-5', month: 'Month 1: Technical Foundation', title: 'Claim & verify Google Business Profile with real office pin & photos', priority: 'Critical', done: false, owner: 'Admin', completedDate: '' },
  // Month 2: Content & Local Authority
  { id: 'm2-1', month: 'Month 2: Content & Local Authority', title: 'Publish Kathmandu Valley sightseeing & EV self-drive guide pages', priority: 'High', done: false, owner: 'Content', completedDate: '' },
  { id: 'm2-2', month: 'Month 2: Content & Local Authority', title: 'Add fuel/toll/driver inclusion tables to top 5 city landing pages', priority: 'Medium', done: false, owner: 'Content', completedDate: '' },
  { id: 'm2-3', month: 'Month 2: Content & Local Authority', title: 'Outreach to 15–20 real hotels, resorts & trekking agencies (log in Backlink Tracker)', priority: 'High', done: false, owner: 'Marketing', completedDate: '' },
  { id: 'm2-4', month: 'Month 2: Content & Local Authority', title: 'Send genuine post-trip Google review requests via WhatsApp', priority: 'High', done: false, owner: 'Operations', completedDate: '' },
  // Month 3: Growth & Conversion
  { id: 'm3-1', month: 'Month 3: Growth & Conversion', title: 'Review GSC high-impression / low-CTR pages and refine meta titles', priority: 'High', done: false, owner: 'SEO', completedDate: '' },
  { id: 'm3-2', month: 'Month 3: Growth & Conversion', title: 'Audit booking & Quick Quote enquiry funnel drop-offs in GA4', priority: 'Medium', done: false, owner: 'Marketing', completedDate: '' },
  { id: 'm3-3', month: 'Month 3: Growth & Conversion', title: 'Review Competitor Monitor updates & plan next 90-day cycle', priority: 'Low', done: false, owner: 'Admin', completedDate: '' },
];

const PRIORITY_STYLE = {
  Critical: 'bg-rose-50 text-rose-700',
  High: 'bg-amber-50 text-amber-700',
  Medium: 'bg-blue-50 text-[#EA580C]',
  Low: 'bg-slate-100 text-slate-600',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export default function SeoGrowthPlanner() {
  const [tasks, setTasks] = useState(() => loadJson(PLAN_KEY, DEFAULT_TASKS));
  const [reports, setReports] = useState(() => loadJson(REPORTS_KEY, []));
  const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [reportNote, setReportNote] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMonth, setNewTaskMonth] = useState('Month 1: Technical Foundation');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');

  const persistTasks = (next) => {
    setTasks(next);
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const persistReports = (next) => {
    setReports(next);
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const toggleTask = (id) => {
    const today = new Date().toISOString().slice(0, 10);
    persistTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, done: !t.done, completedDate: !t.done ? today : '' } : t
      )
    );
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    persistTasks([
      ...tasks,
      {
        id: `task-${Date.now()}`,
        month: newTaskMonth,
        title: newTaskTitle.trim(),
        priority: newTaskPriority,
        done: false,
        owner: 'Admin',
        completedDate: '',
      },
    ]);
    setNewTaskTitle('');
  };

  const generateMonthlyReport = () => {
    const enquiries = getEnquiries();
    const monthEnquiries = enquiries.filter((e) => (e.createdAt || '').startsWith(reportMonth));
    const confirmedBookings = monthEnquiries.filter((e) => e.status === 'Confirmed').length;
    const blogCount = getAllBlogPosts().length;
    const completedTasks = tasks.filter((t) => t.done).length;

    const report = {
      id: `rep-${Date.now()}`,
      month: reportMonth,
      generatedAt: new Date().toISOString().slice(0, 10),
      organicClicks: 'Not connected (GSC)',
      impressions: 'Not connected (GSC)',
      organicVisitors: 'Not connected (GA4)',
      totalEnquiries: monthEnquiries.length,
      confirmedBookings,
      publishedBlogGuides: blogCount,
      completedPlanTasks: `${completedTasks}/${tasks.length}`,
      notes: reportNote.trim() || 'Connect GSC & GA4 APIs in server/.env to populate live search traffic metrics.',
    };
    persistReports([report, ...reports]);
    setReportNote('');
  };

  const exportReportCsv = (rep) => {
    const rows = [
      ['Field', 'Value'],
      ['Month', rep.month],
      ['Generated Date', rep.generatedAt],
      ['Organic Clicks', rep.organicClicks],
      ['Search Impressions', rep.impressions],
      ['Organic Visitors', rep.organicVisitors],
      ['Total Enquiries (Quote Form)', String(rep.totalEnquiries)],
      ['Confirmed Bookings', String(rep.confirmedBookings)],
      ['Published Blog Guides', String(rep.publishedBlogGuides)],
      ['90-Day Plan Progress', rep.completedPlanTasks],
      ['Notes', rep.notes],
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nepal-on-wheel-monthly-seo-${rep.month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteReport = (id) => {
    persistReports(reports.filter((r) => r.id !== id));
  };

  const months = [
    'Month 1: Technical Foundation',
    'Month 2: Content & Local Authority',
    'Month 3: Growth & Conversion',
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Monthly SEO Reports &amp; 90-Day Growth Plan</h2>
            <p className="text-xs text-slate-500">
              {doneCount} of {tasks.length} tasks completed ({pct}%) • Zero fabricated search traffic numbers
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer print:hidden"
        >
          <Printer className="w-3.5 h-3.5" />
          Print / Save PDF
        </button>
      </div>

      {/* Monthly Report Generator */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-base font-black text-slate-900">Generate Monthly SEO Report</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <input
            type="month"
            value={reportMonth}
            onChange={(e) => setReportMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            placeholder="Executive note / completed highlights..."
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="button"
            onClick={generateMonthlyReport}
            className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold cursor-pointer"
          >
            Generate Report
          </button>
        </div>

        {reports.length === 0 ? (
          <p className="text-xs text-slate-400">No monthly snapshots generated yet.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                <tr>
                  <th className="px-4 py-2.5">Month</th>
                  <th className="px-3 py-2.5">Enquiries</th>
                  <th className="px-3 py-2.5">Confirmed</th>
                  <th className="px-3 py-2.5">Blog Guides</th>
                  <th className="px-3 py-2.5">Plan Progress</th>
                  <th className="px-3 py-2.5">Notes</th>
                  <th className="px-4 py-2.5 text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((rep) => (
                  <tr key={rep.id}>
                    <td className="px-4 py-2.5 font-bold text-slate-900">{rep.month}</td>
                    <td className="px-3 py-2.5">{rep.totalEnquiries}</td>
                    <td className="px-3 py-2.5">{rep.confirmedBookings}</td>
                    <td className="px-3 py-2.5">{rep.publishedBlogGuides}</td>
                    <td className="px-3 py-2.5 font-bold text-[#EA580C]">{rep.completedPlanTasks}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-xs">{rep.notes}</td>
                    <td className="px-4 py-2.5 text-right print:hidden">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => exportReportCsv(rep)}
                          title="Export CSV"
                          className="p-1.5 rounded-lg border border-slate-200 text-[#EA580C] hover:bg-blue-50 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReport(rep.id)}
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
        )}
      </div>

      {/* 90-Day SEO Growth Plan */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-black text-slate-900">90-Day SEO Growth Plan</h3>
          <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs print:hidden">
          <input
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add new SEO task..."
            className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={newTaskMonth}
            onChange={(e) => setNewTaskMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            {months.map((m) => (
              <option key={m} value={m}>{m.split(':')[0]}</option>
            ))}
          </select>
          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#EA580C] text-white font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {months.map((month) => (
            <div key={month} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#0A2A43]">{month}</h4>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.month === month)
                  .map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="w-full text-left p-3 rounded-xl bg-white border border-slate-200/80 hover:border-blue-200 flex items-start gap-2.5 cursor-pointer"
                    >
                      {task.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className={`text-xs font-bold leading-snug ${task.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {task.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className={`px-2 py-0.5 rounded-full ${PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.Medium}`}>
                            {task.priority}
                          </span>
                          <span className="text-slate-400">{task.owner}</span>
                          {task.completedDate && <span className="text-emerald-600">Done {task.completedDate}</span>}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
