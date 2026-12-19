import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect, authorize } from '../middleware/auth.js';
import { runSeoAudit, loadAuditHistory, scanImageSizes } from '../utils/seoAuditEngine.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientPublicPath = path.resolve(__dirname, '../../../client/public');
const clientDistPath = path.resolve(__dirname, '../../../client/dist');

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, { timestamp: Date.now(), data });
}

function getIntegrationStatus() {
  const gscConfigured = Boolean(
    process.env.GSC_SITE_URL &&
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GSC_REFRESH_TOKEN
  );
  const ga4Configured = Boolean(
    process.env.GA4_PROPERTY_ID &&
      ((process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GA4_REFRESH_TOKEN) ||
        (process.env.GA4_CLIENT_EMAIL && process.env.GA4_PRIVATE_KEY))
  );
  return { gscConfigured, ga4Configured };
}

function resolveDateRange(range = '30d', startParam, endParam) {
  const end = endParam ? new Date(endParam) : new Date();
  const start = startParam ? new Date(startParam) : new Date(end);
  if (!startParam) {
    const days = range === 'today' ? 0 : range === '7d' ? 7 : range === '90d' ? 90 : 30;
    start.setDate(end.getDate() - days);
  }
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

function readPublicFile(filename) {
  const distFile = path.join(clientDistPath, filename);
  if (fs.existsSync(distFile)) return fs.readFileSync(distFile, 'utf8');
  const pubFile = path.join(clientPublicPath, filename);
  if (fs.existsSync(pubFile)) return fs.readFileSync(pubFile, 'utf8');
  return null;
}

function computeSeoHealth() {
  const status = getIntegrationStatus();
  const sitemapXml = readPublicFile('sitemap.xml');
  const robotsTxt = readPublicFile('robots.txt');
  const llmsTxt = readPublicFile('llms.txt');
  const sitemapUrlCount = sitemapXml ? (sitemapXml.match(/<loc>/g) || []).length : 0;

  const alerts = [];
  if (!status.gscConfigured) {
    alerts.push({
      severity: 'info',
      code: 'GSC_NOT_CONNECTED',
      title: 'Google Search Console API not connected',
      detail:
        'Configure GSC_SITE_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GSC_REFRESH_TOKEN on the server to retrieve live clicks, impressions, CTR, and average position.',
    });
  }
  if (!status.ga4Configured) {
    alerts.push({
      severity: 'info',
      code: 'GA4_NOT_CONNECTED',
      title: 'Google Analytics 4 Data API not connected',
      detail:
        'Configure GA4_PROPERTY_ID and OAuth/service-account credentials on the server to retrieve live organic sessions, landing pages, and conversion events.',
    });
  }
  if (!sitemapXml || sitemapUrlCount === 0) {
    alerts.push({
      severity: 'warning',
      code: 'SITEMAP_MISSING',
      title: 'sitemap.xml missing or empty',
      detail: 'Generate client/public/sitemap.xml and rebuild so search engines can discover all public URLs.',
    });
  }
  if (!robotsTxt) {
    alerts.push({
      severity: 'warning',
      code: 'ROBOTS_MISSING',
      title: 'robots.txt missing',
      detail: 'Add client/public/robots.txt with Sitemap directive and admin/checkout disallow rules.',
    });
  }

  return {
    checks: {
      sitemapPresent: Boolean(sitemapXml),
      sitemapUrlCount,
      robotsPresent: Boolean(robotsTxt),
      llmsPresent: Boolean(llmsTxt),
      gscConnected: status.gscConfigured,
      ga4Connected: status.ga4Configured,
    },
    alerts,
  };
}

// Secure admin-only routes (never expose OAuth tokens or secrets to frontend)
router.use(protect, authorize('admin', 'staff'));

router.get('/status', (req, res) => {
  res.json({
    success: true,
    ...getIntegrationStatus(),
  });
});

router.get('/health', (req, res) => {
  const cached = getCached('seo_health');
  if (cached) return res.json({ success: true, cached: true, ...cached });

  const health = computeSeoHealth();
  setCached('seo_health', health);
  return res.json({ success: true, cached: false, ...health });
});

router.get('/overview', (req, res) => {
  const { range = '30d', start, end } = req.query;
  const dateRange = resolveDateRange(range, start, end);
  const status = getIntegrationStatus();
  const health = computeSeoHealth();

  // Never fabricate clicks, impressions, sessions, or rankings when APIs aren't connected.
  return res.json({
    success: true,
    dateRange,
    integrations: status,
    metrics: {
      organicClicks: null,
      impressions: null,
      avgPosition: null,
      avgCtr: null,
      organicVisitors: null,
      newUsers: null,
      engagementRate: null,
    },
    queries: [],
    pages: [],
    devices: [],
    countries: [],
    trends: [],
    note:
      status.gscConfigured || status.ga4Configured
        ? 'API credentials detected. Connect live Google OAuth token refresh logic to populate historical series.'
        : 'Google Search Console and GA4 API credentials are not configured on this server. No fabricated analytics data is returned.',
    health,
  });
});

router.post('/audit/run', (req, res) => {
  try {
    const report = runSeoAudit();
    cache.delete('seo_health');
    return res.json({ success: true, report });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/audit/history', (req, res) => {
  const history = loadAuditHistory();
  return res.json({ success: true, history });
});

router.get('/images', (req, res) => {
  const cached = getCached('seo_images');
  if (cached) return res.json({ success: true, cached: true, ...cached });
  const data = scanImageSizes();
  setCached('seo_images', data);
  return res.json({ success: true, cached: false, ...data });
});

export default router;
