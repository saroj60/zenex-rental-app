import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  Download,
  AlertCircle,
  CheckCircle2,
  Info,
  RefreshCw,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import api from '../../../services/api';
import { getEnquiries } from '../../../utils/enquiriesStore';

const TARGET_KEYWORDS = [
  { keyword: 'Car Rental Nepal', targetPage: '/' },
  { keyword: 'Car Rental Kathmandu', targetPage: '/car-rental-kathmandu' },
  { keyword: 'Self Drive Car Rental Nepal', targetPage: '/blog/self-drive-car-rental-in-nepal' },
  { keyword: 'Jeep Rental Nepal', targetPage: '/blog/jeep-rental-for-nepal-mountain-trips' },
  { keyword: 'SUV Rental Nepal', targetPage: '/cars?category=suv' },
  { keyword: 'Car Hire with Driver Nepal', targetPage: '/blog/car-rental-with-driver-in-nepal' },
  { keyword: 'Airport Transfer Kathmandu', targetPage: '/occasions/airport-transfer' },
  { keyword: 'Rent a Car in Nepal', targetPage: '/cars' },
];

const RANGE_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'custom', label: 'Custom' },
];

export default function SeoDashboard() {
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [apiError, setApiError] = useState('');
  const [auditReport, setAuditReport] = useState(null);
  const [runningAudit, setRunningAudit] = useState(false);
  const [oversizedImages, setOversizedImages] = useState([]);

  const runLiveAudit = async () => {
    setRunningAudit(true);
    setApiError('');
    try {
      const [auditRes, imgRes] = await Promise.all([
        api.post('/admin/seo/audit/run'),
        api.get('/admin/seo/images'),
      ]);
      setAuditReport(auditRes.data.report);
      setOversizedImages((imgRes.data.images || []).filter((i) => i.oversized));
    } catch (err) {
      setApiError(
        err.response?.status === 401
          ? 'Sign in with a live backend admin token to run the automated server SEO audit.'
          : 'Could not run SEO audit right now.'
      );
    } finally {
      setRunningAudit(false);
    }
  };
  const [aiLogs, setAiLogs] = useState(() => {
    try {
      const raw = localStorage.getItem('now_ai_visibility_logs_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [aiForm, setAiForm] = useState({
    platform: 'ChatGPT',
    prompt: '',
    mentioned: 'No',
    citedUrl: '',
    checkedDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const addAiLog = (e) => {
    e.preventDefault();
    if (!aiForm.prompt.trim()) return;
    const next = [{ id: `ai-${Date.now()}`, ...aiForm, prompt: aiForm.prompt.trim() }, ...aiLogs];
    setAiLogs(next);
    try {
      localStorage.setItem('now_ai_visibility_logs_v1', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setAiForm({ ...aiForm, prompt: '', citedUrl: '', notes: '' });
  };

  const removeAiLog = (id) => {
    const next = aiLogs.filter((item) => item.id !== id);
    setAiLogs(next);
    try {
      localStorage.setItem('now_ai_visibility_logs_v1', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const enquiries = useMemo(() => getEnquiries(), [range]);

  const filteredEnquiries = useMemo(() => {
    const now = new Date();
    const start =
      range === 'custom' && customStart
        ? new Date(customStart)
        : new Date(
            now.getTime() -
              (range === 'today' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : 30) * 86400000
          );
    const end = range === 'custom' && customEnd ? new Date(`${customEnd}T23:59:59`) : now;

    return enquiries.filter((e) => {
      if (!e.createdAt) return true;
      const d = new Date(e.createdAt);
      return d >= start && d <= end;
    });
  }, [enquiries, range, customStart, customEnd]);

  const confirmedCount = filteredEnquiries.filter((e) => e.status === 'Confirmed').length;

  const fetchOverview = async () => {
    setLoading(true);
    setApiError('');
    try {
      const params = { range };
      if (range === 'custom' && customStart && customEnd) {
        params.start = customStart;
        params.end = customEnd;
      }
      const res = await api.get('/admin/seo/overview', { params });
      setOverview(res.data);
    } catch (err) {
      setOverview(null);
      setApiError(
        err.response?.status === 401
          ? 'Sign in with a live backend admin token to load server SEO API status.'
          : 'Backend SEO API unavailable right now. Showing local enquiry counts only.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range === 'custom' && (!customStart || !customEnd)) return;
    fetchOverview();
  }, [range, customStart, customEnd]);

  const metrics = overview?.metrics || {};
  const gscConnected = Boolean(overview?.integrations?.gscConfigured);
  const ga4Connected = Boolean(overview?.integrations?.ga4Configured);
  const alerts = overview?.health?.alerts || [
    {
      severity: 'info',
      title: 'Google Search Console & GA4 not connected',
      detail:
        'Add server-side credentials in server/.env (see server/.env.example) to retrieve live clicks, impressions, sessions, and CTR. No fake analytics data is displayed.',
    },
  ];

  const kpiCards = [
    { label: 'Total Organic Clicks', value: metrics.organicClicks ?? '—', sub: gscConnected ? 'GSC' : 'Connect GSC' },
    { label: 'Search Impressions', value: metrics.impressions ?? '—', sub: gscConnected ? 'GSC' : 'Connect GSC' },
    { label: 'Avg Search Position', value: metrics.avgPosition ?? '—', sub: 'GSC avg (not exact rank)' },
    { label: 'Average CTR', value: metrics.avgCtr != null ? `${metrics.avgCtr}%` : '—', sub: gscConnected ? 'GSC' : 'Connect GSC' },
    { label: 'Organic Visitors', value: metrics.organicVisitors ?? '—', sub: ga4Connected ? 'GA4' : 'Connect GA4' },
    { label: 'Total Booking Enquiries', value: filteredEnquiries.length, sub: 'From quote form' },
    { label: 'WhatsApp Enquiries', value: '—', sub: 'Track via GA4 whatsapp_click' },
    { label: 'Phone Enquiries', value: '—', sub: 'Track via GA4 phone_click' },
    {
      label: 'Conversion Rate',
      value:
        metrics.organicVisitors > 0
          ? `${((filteredEnquiries.length / metrics.organicVisitors) * 100).toFixed(2)}%`
          : '—',
      sub: 'Needs GA4 visitors',
    },
  ];

  const funnelSteps = [
    { label: 'Website Visitors', value: metrics.organicVisitors ?? '—', note: ga4Connected ? 'GA4' : 'Connect GA4' },
    { label: 'Vehicle Views', value: '—', note: 'GA4 vehicle_view' },
    { label: 'Enquiry Started', value: '—', note: 'GA4 booking_form_start' },
    { label: 'Enquiry Submitted', value: filteredEnquiries.length, note: 'Live local enquiries' },
    { label: 'Booking Confirmed', value: confirmedCount, note: 'Status: Confirmed' },
  ];

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Source / Note'],
      ...kpiCards.map((c) => [c.label, String(c.value), c.sub]),
      [],
      ['Target Keyword', 'Target Landing Page', 'Verified Position', 'Impressions', 'Clicks'],
      ...TARGET_KEYWORDS.map((k) => [k.keyword, k.targetPage, 'Not connected', '—', '—']),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nepal-on-wheel-seo-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">SEO Performance &amp; Analytics Dashboard</h2>
            <p className="text-xs text-slate-500">
              Google Search Console, GA4 Data API, keyword tracking &amp; booking conversion funnel
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  range === opt.id ? 'bg-white text-[#EA580C] shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={fetchOverview}
            disabled={loading}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {range === 'custom' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 text-xs">
          <Calendar className="w-4 h-4 text-slate-500" />
          <label className="flex items-center gap-2">
            <span className="font-bold text-slate-600">From</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold text-slate-600">To</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </label>
        </div>
      )}

      {/* Integration Status Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            {gscConnected ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <Info className="w-5 h-5 text-amber-600" />
            )}
            <div>
              <div className="font-black text-slate-900">Google Search Console API</div>
              <div className="text-slate-500">
                {gscConnected ? 'Credentials detected on backend' : 'Not connected — set OAuth vars in server/.env'}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full font-bold ${
              gscConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {gscConnected ? 'Configured' : 'Disconnected'}
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            {ga4Connected ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <Info className="w-5 h-5 text-amber-600" />
            )}
            <div>
              <div className="font-black text-slate-900">Google Analytics 4 Data API</div>
              <div className="text-slate-500">
                {ga4Connected ? 'Credentials detected on backend' : 'Not connected — set GA4_PROPERTY_ID in server/.env'}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full font-bold ${
              ga4Connected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {ga4Connected ? 'Configured' : 'Disconnected'}
          </span>
        </div>
      </div>

      {apiError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* 9 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
            <div className="text-xs font-bold text-slate-500">{card.label}</div>
            <div className="text-2xl font-black text-[#0A2A43]">{card.value}</div>
            <div className="text-[11px] text-slate-400">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Conversion Funnel */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-base font-black text-slate-900">Booking Conversion Funnel</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {funnelSteps.map((step, i) => (
            <div key={step.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-1">
              <div className="text-[10px] uppercase font-black text-[#EA580C]">Step {i + 1}</div>
              <div className="text-xl font-black text-slate-900">{step.value}</div>
              <div className="text-xs font-bold text-slate-700">{step.label}</div>
              <div className="text-[10px] text-slate-400">{step.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Keyword Performance Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900">Priority Keyword Tracking</h3>
            <p className="text-xs text-slate-500">
              Note: Google Search Console average position is not an exact live rank tracker. Connect GSC or an authorized rank-tracking API for verified positions.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-5 py-3.5">Keyword</th>
                <th className="px-4 py-3.5">Target Page</th>
                <th className="px-4 py-3.5">Position</th>
                <th className="px-4 py-3.5">Change</th>
                <th className="px-4 py-3.5">Impressions</th>
                <th className="px-4 py-3.5">Clicks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TARGET_KEYWORDS.map((k) => (
                <tr key={k.keyword} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-bold text-slate-900">{k.keyword}</td>
                  <td className="px-4 py-3">
                    <a
                      href={k.targetPage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#EA580C] font-mono hover:underline inline-flex items-center gap-1"
                    >
                      {k.targetPage}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="px-4 py-3 text-slate-400">Verify via GSC</td>
                  <td className="px-4 py-3 text-slate-400">—</td>
                  <td className="px-4 py-3 text-slate-400">—</td>
                  <td className="px-4 py-3 text-slate-400">—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual AI Search Visibility Tracker */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <div>
          <h3 className="text-base font-black text-slate-900">Manual AI Search Visibility Log</h3>
          <p className="text-xs text-slate-500">
            Record real manual checks of how ChatGPT, Google Gemini, or Perplexity mention Nepal On Wheel. No private AI ranking data is fabricated.
          </p>
        </div>

        <form onSubmit={addAiLog} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
          <select
            value={aiForm.platform}
            onChange={(e) => setAiForm({ ...aiForm, platform: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option>ChatGPT</option>
            <option>Google Gemini</option>
            <option>Perplexity</option>
            <option>Microsoft Copilot</option>
          </select>
          <input
            required
            value={aiForm.prompt}
            onChange={(e) => setAiForm({ ...aiForm, prompt: e.target.value })}
            placeholder="Prompt tested (e.g. best car rental in Kathmandu)"
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={aiForm.mentioned}
            onChange={(e) => setAiForm({ ...aiForm, mentioned: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="Yes">Mentioned: Yes</option>
            <option value="No">Mentioned: No</option>
          </select>
          <input
            value={aiForm.citedUrl}
            onChange={(e) => setAiForm({ ...aiForm, citedUrl: e.target.value })}
            placeholder="Cited URL (optional)"
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold cursor-pointer"
          >
            Log Check
          </button>
        </form>

        {aiLogs.length === 0 ? (
          <p className="text-xs text-slate-400">No manual AI visibility checks logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <tr>
                  <th className="px-3 py-2">Platform</th>
                  <th className="px-3 py-2">Prompt</th>
                  <th className="px-3 py-2">Mentioned</th>
                  <th className="px-3 py-2">Cited URL</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {aiLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2 font-bold text-slate-900">{log.platform}</td>
                    <td className="px-3 py-2 text-slate-700">{log.prompt}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          log.mentioned === 'Yes'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {log.mentioned}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-[#EA580C] font-mono">{log.citedUrl || '—'}</td>
                    <td className="px-3 py-2 text-slate-500">{log.checkedDate}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeAiLog(log.id)}
                        className="text-rose-600 hover:underline font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Automated SEO Audit Runner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900">Automated SEO Health Checker</h3>
            <p className="text-xs text-slate-500">
              Scans titles, descriptions, canonicals, robots directives, sitemap.xml, and oversized images. Scheduled automatically on the server (default: every 6 hours).
            </p>
          </div>
          <button
            type="button"
            disabled={runningAudit}
            onClick={runLiveAudit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningAudit ? 'animate-spin' : ''}`} />
            {runningAudit ? 'Running Audit...' : 'Run Audit Now'}
          </button>
        </div>

        {auditReport && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#EA580C]">
                Health Score: {auditReport.score}/100
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700">
                Critical: {auditReport.criticalCount}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700">
                Warnings: {auditReport.warningCount}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">
                Passed: {auditReport.passedCount}
              </span>
            </div>

            {auditReport.critical?.length > 0 && (
              <div className="space-y-1.5">
                {auditReport.critical.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    <strong>{c.type}</strong> ({c.route}): {c.message}
                  </div>
                ))}
              </div>
            )}

            {auditReport.warnings?.length > 0 && (
              <div className="space-y-1.5">
                {auditReport.warnings.map((w, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    <strong>{w.type}</strong> ({w.route}): {w.message}
                  </div>
                ))}
              </div>
            )}

            {auditReport.passed?.length > 0 && (
              <div className="space-y-1.5">
                {auditReport.passed.map((p, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    ✓ {p.message}
                  </div>
                ))}
              </div>
            )}

            {oversizedImages.length > 0 && (
              <div className="pt-2 space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Oversized Images (&gt; 300 KB — Recommend WebP/AVIF)
                </h4>
                <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <tr>
                        <th className="px-3 py-2">Image Path</th>
                        <th className="px-3 py-2">Size</th>
                        <th className="px-3 py-2">Format</th>
                        <th className="px-3 py-2">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {oversizedImages.map((img) => (
                        <tr key={img.path}>
                          <td className="px-3 py-2 font-mono text-slate-800">{img.path}</td>
                          <td className="px-3 py-2 font-bold text-amber-700">{img.sizeKb} KB</td>
                          <td className="px-3 py-2">{img.format}</td>
                          <td className="px-3 py-2 text-slate-600">{img.recommendation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SEO Health & Alerts */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
        <h3 className="text-base font-black text-slate-900">SEO Alerts &amp; Technical Checks</h3>
        {overview?.health?.checks && (
          <div className="flex flex-wrap gap-2 text-xs pb-1">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              sitemap.xml: {overview.health.checks.sitemapUrlCount} URLs
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              robots.txt: {overview.health.checks.robotsPresent ? 'OK' : 'Missing'}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              llms.txt: {overview.health.checks.llmsPresent ? 'OK' : 'Missing'}
            </span>
          </div>
        )}
        <div className="space-y-2.5">
          {alerts.map((a, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1"
            >
              <div className="font-black text-slate-900 flex items-center gap-2">
                {a.severity === 'warning' ? (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <Info className="w-4 h-4 text-[#EA580C] shrink-0" />
                )}
                {a.title}
              </div>
              <p className="text-slate-600 pl-6">{a.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
