import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { injectSeoIntoHtml } from './utils/seoMeta.js';
import { runSeoAudit } from './utils/seoAuditEngine.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import seoAnalyticsRoutes from './routes/seoAnalyticsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/seo', seoAnalyticsRoutes);
app.use('/api', contentRoutes);

// Base Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'Nepal On Wheel API',
    version: '1.0.0',
    time: new Date().toISOString(),
  });
});

// Serve built React client in production if present
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const indexHtmlPath = path.join(clientDistPath, 'index.html');
if (fs.existsSync(indexHtmlPath)) {
  const indexHtmlTemplate = fs.readFileSync(indexHtmlPath, 'utf8');

  // Canonical host redirect: www.nepalonwheel.com -> nepalonwheel.com (301)
  app.use((req, res, next) => {
    const host = (req.headers.host || '').toLowerCase();
    if (host === 'www.nepalonwheel.com') {
      return res.redirect(301, `https://nepalonwheel.com${req.originalUrl}`);
    }
    return next();
  });

  // Proper 301 redirects for /car-rental-in-* aliases to canonical URLs
  app.get('/car-rental-in-nepal', (req, res) => res.redirect(301, '/'));
  app.get('/car-rental-in-:citySlug', (req, res) =>
    res.redirect(301, `/car-rental-${req.params.citySlug.toLowerCase()}`)
  );

  // Serve root with SEO meta injection before express.static serves raw index.html
  app.get('/', (req, res) => {
    res.type('html').send(injectSeoIntoHtml(indexHtmlTemplate, req.path));
  });

  app.use(
    express.static(clientDistPath, {
      index: false,
      redirect: false,
      maxAge: '7d',
      etag: true,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(html|xml|txt)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=300');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    const html = injectSeoIntoHtml(indexHtmlTemplate, req.path);
    res.type('html').send(html);
  });
}

// Central Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Nepal On Wheel Server running on port ${PORT}`);

  // Run one non-blocking SEO audit shortly after startup and schedule periodic checks
  const intervalMinutes = Number(process.env.SEO_AUDIT_INTERVAL_MINUTES || 360);
  if (intervalMinutes > 0) {
    setTimeout(() => {
      try {
        const report = runSeoAudit();
        console.log(`🔎 SEO Audit completed — Score: ${report.score}/100 (${report.criticalCount} critical, ${report.warningCount} warnings)`);
      } catch (err) {
        console.error('SEO startup audit error:', err.message);
      }
    }, 2000).unref();
    setInterval(() => {
      try {
        runSeoAudit();
      } catch (err) {
        console.error('Scheduled SEO audit error:', err.message);
      }
    }, intervalMinutes * 60 * 1000).unref();
  }
});
