import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getRouteSeoMeta } from './seoMeta.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientPublicPath = path.resolve(__dirname, '../../../client/public');
const clientDistPath = path.resolve(__dirname, '../../../client/dist');
const dataDir = path.resolve(__dirname, '../../data');
const historyFile = path.join(dataDir, 'seo-audit-history.json');

const CORE_ROUTES = [
  '/',
  '/cars',
  '/blog',
  '/about',
  '/how-it-works',
  '/contact',
  '/faq',
  '/terms',
  '/privacy',
  '/cancellation-policy',
  '/car-rental-kathmandu',
  '/car-rental-lalitpur',
  '/car-rental-bhaktapur',
  '/car-rental-pokhara',
  '/car-rental-chitwan',
  '/occasions/airport-transfer',
  '/occasions/wedding',
  '/blog/complete-guide-to-car-rental-in-nepal',
  '/blog/jeep-rental-for-nepal-mountain-trips',
  '/cars/hyundai-creta',
  '/cars/toyota-fortuner',
  '/cars/byd-atto-3',
];

const PRIVATE_ROUTES = ['/admin', '/checkout/test', '/booking-confirmation/test', '/welcome'];
const OVERSIZED_IMAGE_BYTES = 300 * 1024; // 300 KB threshold
const MAX_HISTORY = 25;

function readPublicFile(filename) {
  const distFile = path.join(clientDistPath, filename);
  if (fs.existsSync(distFile)) return fs.readFileSync(distFile, 'utf8');
  const pubFile = path.join(clientPublicPath, filename);
  if (fs.existsSync(pubFile)) return fs.readFileSync(pubFile, 'utf8');
  return null;
}

export function scanImageSizes() {
  const results = [];
  const folders = ['cars', 'cities', 'occasions', 'landscapes'];

  for (const folder of folders) {
    const dir = path.join(clientPublicPath, folder);
    if (!fs.existsSync(dir)) continue;

    for (const file of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      if (!['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext)) continue;

      const sizeKb = Math.round(stat.size / 1024);
      const isOversized = stat.size > OVERSIZED_IMAGE_BYTES;
      const isLegacyFormat = ['.jpg', '.jpeg', '.png'].includes(ext);

      results.push({
        path: `/${folder}/${file}`,
        sizeKb,
        format: ext.replace('.', '').toUpperCase(),
        oversized: isOversized,
        recommendation: isOversized
          ? `Compress and convert to WebP/AVIF (currently ${sizeKb} KB, target < 250 KB)`
          : isLegacyFormat
          ? 'Consider converting to WebP/AVIF for faster mobile loading'
          : 'Optimized format',
      });
    }
  }

  results.sort((a, b) => b.sizeKb - a.sizeKb);
  return {
    totalImages: results.length,
    oversizedCount: results.filter((r) => r.oversized).length,
    images: results,
  };
}

export function runSeoAudit() {
  const critical = [];
  const warnings = [];
  const passed = [];

  // 1. Metadata & duplicate checks across key routes
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const route of CORE_ROUTES) {
    const meta = getRouteSeoMeta(route);
    if (!meta.title || meta.title.trim().length < 10) {
      critical.push({ type: 'MISSING_TITLE', route, message: `Missing or too-short SEO title on ${route}` });
    } else if (seenTitles.has(meta.title)) {
      warnings.push({
        type: 'DUPLICATE_TITLE',
        route,
        message: `Duplicate title shared with ${seenTitles.get(meta.title)}: "${meta.title}"`,
      });
    } else {
      seenTitles.set(meta.title, route);
    }

    if (!meta.description || meta.description.trim().length < 40) {
      critical.push({ type: 'MISSING_DESCRIPTION', route, message: `Missing or short meta description on ${route}` });
    } else if (seenDescriptions.has(meta.description)) {
      warnings.push({
        type: 'DUPLICATE_DESCRIPTION',
        route,
        message: `Duplicate meta description shared with ${seenDescriptions.get(meta.description)}`,
      });
    } else {
      seenDescriptions.set(meta.description, route);
    }

    if (!meta.canonical || !meta.canonical.startsWith('https://')) {
      critical.push({ type: 'INVALID_CANONICAL', route, message: `Canonical URL missing or not HTTPS on ${route}` });
    }
    if (meta.robots !== 'index, follow') {
      warnings.push({ type: 'UNEXPECTED_ROBOTS', route, message: `Expected "index, follow" on ${route}, got "${meta.robots}"` });
    }
  }
  passed.push({ type: 'META_SCAN', message: `Checked titles, descriptions, canonicals, and robots directives on ${CORE_ROUTES.length} core public routes.` });

  // 2. Private route noindex verification
  let privateOk = true;
  for (const route of PRIVATE_ROUTES) {
    const meta = getRouteSeoMeta(route);
    if (!meta.robots.includes('noindex')) {
      privateOk = false;
      critical.push({ type: 'PRIVATE_INDEXABLE', route, message: `Private route ${route} is missing noindex directive` });
    }
  }
  if (privateOk) {
    passed.push({ type: 'PRIVATE_NOINDEX', message: `All ${PRIVATE_ROUTES.length} private/transactional routes verified as noindex, nofollow.` });
  }

  // 3. sitemap.xml validation
  const sitemapXml = readPublicFile('sitemap.xml');
  if (!sitemapXml) {
    critical.push({ type: 'SITEMAP_MISSING', route: '/sitemap.xml', message: 'sitemap.xml is missing.' });
  } else {
    const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    const leaked = locs.filter((u) => /\/(admin|checkout|login|register|dashboard|booking-confirmation)\b/i.test(u));
    if (locs.length === 0) {
      critical.push({ type: 'SITEMAP_EMPTY', route: '/sitemap.xml', message: 'sitemap.xml contains 0 URLs.' });
    } else if (leaked.length > 0) {
      critical.push({ type: 'SITEMAP_LEAK', route: '/sitemap.xml', message: `Private URL(s) found in sitemap.xml: ${leaked.join(', ')}` });
    } else {
      passed.push({ type: 'SITEMAP_VALID', message: `sitemap.xml valid with ${locs.length} public URLs and no private route leaks.` });
    }
  }

  // 4. robots.txt & llms.txt checks
  const robotsTxt = readPublicFile('robots.txt');
  if (!robotsTxt) {
    critical.push({ type: 'ROBOTS_MISSING', route: '/robots.txt', message: 'robots.txt is missing.' });
  } else if (!/Sitemap:\s*https:\/\//i.test(robotsTxt)) {
    warnings.push({ type: 'ROBOTS_NO_SITEMAP', route: '/robots.txt', message: 'robots.txt does not declare an absolute HTTPS Sitemap URL.' });
  } else {
    passed.push({ type: 'ROBOTS_VALID', message: 'robots.txt present with absolute HTTPS Sitemap declaration.' });
  }

  const llmsTxt = readPublicFile('llms.txt');
  if (llmsTxt) {
    passed.push({ type: 'LLMS_PRESENT', message: 'llms.txt present for AI crawler discoverability.' });
  }

  // 5. Image size audit
  const imageAudit = scanImageSizes();
  if (imageAudit.oversizedCount > 0) {
    warnings.push({
      type: 'OVERSIZED_IMAGES',
      route: '/cars',
      message: `${imageAudit.oversizedCount} of ${imageAudit.totalImages} public images exceed 300 KB. Convert to WebP/AVIF for faster mobile Core Web Vitals.`,
    });
  } else {
    passed.push({ type: 'IMAGES_OPTIMIZED', message: `All ${imageAudit.totalImages} scanned images are under 300 KB.` });
  }

  // Health score (deduct 15 per critical, 5 per warning, floor at 0)
  const score = Math.max(0, Math.min(100, 100 - critical.length * 15 - warnings.length * 5));

  const report = {
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    score,
    criticalCount: critical.length,
    warningCount: warnings.length,
    passedCount: passed.length,
    critical,
    warnings,
    passed,
    imageSummary: {
      totalImages: imageAudit.totalImages,
      oversizedCount: imageAudit.oversizedCount,
    },
  };

  saveAuditHistory(report);
  return report;
}

export function loadAuditHistory() {
  try {
    if (!fs.existsSync(historyFile)) return [];
    const raw = fs.readFileSync(historyFile, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAuditHistory(report) {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const history = loadAuditHistory();
    const next = [report, ...history].slice(0, MAX_HISTORY);
    fs.writeFileSync(historyFile, JSON.stringify(next, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist SEO audit history:', err.message);
  }
}
