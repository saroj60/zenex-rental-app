import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import WhatsAppIcon from './components/common/WhatsAppIcon';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import Header from './components/layout/Header';
import BottomNavigation from './components/layout/BottomNavigation';

// Keep HomeScreen eager for fast LCP on landing page; lazy-load secondary routes
import HomeScreen from './pages/HomeScreen';
import { SEO_CITY_SLUGS } from './constants/nepalCities';
import { applySeo } from './utils/seo';
import { initAnalytics, trackPageView, trackWhatsAppClick } from './utils/analytics';

const DesignShowcaseScreen = lazy(() => import('./pages/DesignShowcaseScreen'));
const WelcomeScreen = lazy(() => import('./pages/WelcomeScreen'));
const AvailableCarsScreen = lazy(() => import('./pages/AvailableCarsScreen'));
const VehicleDetailsScreen = lazy(() => import('./pages/VehicleDetailsScreen'));
const BookingConfirmationScreen = lazy(() => import('./pages/BookingConfirmationScreen'));
const CheckoutScreen = lazy(() => import('./pages/CheckoutScreen'));
const CityRentalPage = lazy(() => import('./pages/CityRentalPage'));
const OccasionBlogPage = lazy(() => import('./pages/OccasionBlogPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const ServiceLandingPage = lazy(() => import('./pages/ServiceLandingPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AboutUsPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.AboutUsPage })));
const HowItWorksPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.HowItWorksPage })));
const ContactPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.FaqPage })));
const TermsPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./pages/PublicInfoPages').then((m) => ({ default: m.PrivacyPage })));
const CancellationPolicyPage = lazy(() =>
  import('./pages/PublicInfoPages').then((m) => ({ default: m.CancellationPolicyPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F8FC]">
      <div className="w-8 h-8 border-4 border-[#EA580C]/20 border-t-[#EA580C] rounded-full animate-spin" aria-label="Loading page" />
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isShowcase = location.pathname === '/showcase';
  const isWelcomeRoute = location.pathname === '/welcome';
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
  const isCheckoutRoute = location.pathname.startsWith('/checkout');
  const isBookingConfirmRoute = location.pathname.startsWith('/booking-confirmation');

  useEffect(() => {
    if (isAdminRoute) {
      applySeo({
        title: 'Admin Dashboard | Nepal On Wheel',
        description: 'Private admin portal for Nepal On Wheel fleet and reservation management.',
        canonicalPath: '/admin',
        robots: 'noindex, nofollow',
      });
    } else if (isCheckoutRoute) {
      applySeo({
        title: 'Checkout | Nepal On Wheel',
        description: 'Complete your car rental booking with Nepal On Wheel.',
        canonicalPath: '/checkout',
        robots: 'noindex, nofollow',
      });
    } else if (isBookingConfirmRoute) {
      applySeo({
        title: 'Booking Confirmation | Nepal On Wheel',
        description: 'Your car rental reservation confirmation from Nepal On Wheel.',
        canonicalPath: '/booking-confirmation',
        robots: 'noindex, nofollow',
      });
    } else if (isShowcase) {
      applySeo({
        title: 'Design Showcase | Nepal On Wheel',
        description: 'Internal design system preview.',
        canonicalPath: '/showcase',
        robots: 'noindex, nofollow',
      });
    } else if (isWelcomeRoute) {
      applySeo({
        title: 'Welcome | Nepal On Wheel',
        description: 'Sign in or get started with Nepal On Wheel.',
        canonicalPath: '/welcome',
        robots: 'noindex, nofollow',
      });
    }
  }, [isAdminRoute, isCheckoutRoute, isBookingConfirmRoute, isShowcase, isWelcomeRoute]);
  const isInsideIframe = typeof window !== 'undefined' && window.self !== window.top;
  const showBottomNav = !isAdminRoute && !isShowcase && !isWelcomeRoute && !isAuthRoute && !isCheckoutRoute;

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F5F8FC]">
        <Suspense fallback={<RouteFallback />}>
          <AdminDashboard />
        </Suspense>
      </div>
    );
  }

  if (isShowcase) {
    return (
      <div className="min-h-screen bg-[#F5F8FC]">
        <Header isMobileView={isMobileView} setIsMobileView={setIsMobileView} />
        <Suspense fallback={<RouteFallback />}>
          <DesignShowcaseScreen />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <Header isMobileView={isMobileView} setIsMobileView={isInsideIframe ? null : setIsMobileView} />

      {isMobileView && !isInsideIframe ? (
        // Mobile Simulator Frame Mode
        <div className="flex-1 flex items-center justify-center py-6 px-4 bg-slate-900/10">
          <div className="relative w-full max-w-[390px] h-[820px] bg-slate-900 rounded-[50px] p-3 shadow-2xl ring-12 ring-slate-800/80 flex flex-col">
            {/* Notch */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-800 mr-2"></div>
              <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
            </div>

            {/* Inner Mobile Screen Container */}
            <div className="relative flex-1 bg-[#F5F8FC] rounded-[40px] overflow-hidden flex flex-col">
              {/* Status Bar */}
              <div className="h-10 pt-2 px-6 flex items-center justify-between text-xs font-bold text-slate-800 select-none z-30 bg-[#0A2A43] text-white">
                <span>9:41</span>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span>5G</span>
                  <div className="w-5 h-2.5 border border-white rounded-xs p-0.5 flex items-center">
                    <div className="h-full w-full bg-white rounded-2xs"></div>
                  </div>
                </div>
              </div>

              {/* Real Mobile Viewport Iframe */}
              <iframe
                key={location.pathname}
                src={location.pathname}
                className="w-full flex-1 border-0 bg-[#F5F8FC]"
                title="Nepal On Wheel Mobile View"
              />
            </div>
          </div>
        </div>
      ) : (
        // Full Desktop View
        <div className="flex-1 flex flex-col justify-between">
          <div className="flex-1">
            <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/home" element={<HomeScreen />} />
              <Route path="/welcome" element={<WelcomeScreen />} />
              <Route path="/cars" element={<AvailableCarsScreen />} />
              <Route path="/explore-cars" element={<AvailableCarsScreen />} />
              <Route path="/cars/:id" element={<VehicleDetailsScreen />} />
              <Route path="/occasions/:occasionId" element={<OccasionBlogPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/jeep-rental-nepal" element={<ServiceLandingPage serviceKey="jeep-rental-nepal" />} />
              <Route path="/suv-rental-nepal" element={<ServiceLandingPage serviceKey="suv-rental-nepal" />} />
              <Route path="/self-drive-car-rental-nepal" element={<ServiceLandingPage serviceKey="self-drive-car-rental-nepal" />} />
              <Route path="/airport-transfer-kathmandu" element={<ServiceLandingPage serviceKey="airport-transfer-kathmandu" />} />
              <Route path="/tourist-vehicle-rental-nepal" element={<ServiceLandingPage serviceKey="tourist-vehicle-rental-nepal" />} />
              <Route path="/car-rental/:citySlug" element={<CityRentalPage />} />
              {Object.keys(SEO_CITY_SLUGS).map((slug) => (
                <Route
                  key={slug}
                  path={`/car-rental-${slug}`}
                  element={<CityRentalPage />}
                />
              ))}
              <Route path="/checkout" element={<CheckoutScreen />} />
              <Route path="/checkout/:id" element={<CheckoutScreen />} />
              <Route path="/booking-confirmation/:id" element={<BookingConfirmationScreen />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/register" element={<Navigate to="/" replace />} />
              <Route path="/profile" element={<Navigate to="/" replace />} />
              <Route path="/bookings" element={<Navigate to="/" replace />} />
              <Route path="/dashboard" element={<Navigate to="/" replace />} />
              <Route path="/customer" element={<Navigate to="/" replace />} />
              <Route path="/customer/dashboard" element={<Navigate to="/" replace />} />
              <Route path="/favorites" element={<Navigate to="/cars" replace />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms-and-conditions" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/privacy-policy" element={<PrivacyPage />} />
              <Route path="/cancellation-policy" element={<CancellationPolicyPage />} />
              <Route path="/refund-policy" element={<CancellationPolicyPage />} />
            </Routes>
            </Suspense>
          </div>

          {showBottomNav && (
            <div className="md:hidden sticky bottom-0 z-40">
              <BottomNavigation />
            </div>
          )}

          {/* Floating WhatsApp Contact Button */}
          {!isCheckoutRoute && (
            <a
              href="https://wa.me/9779815769007?text=Hello%20Nepal%20On%20Wheel%2C%20I%20would%20like%20to%20inquire%20about%20renting%20a%20car."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('floating_button')}
              aria-label="Chat on WhatsApp"
              className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-xl shadow-emerald-600/30 hover:scale-105 active:scale-95 transition-all"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Chat on WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <Router>
          <AppContent />
        </Router>
      </BookingProvider>
    </AuthProvider>
  );
}
