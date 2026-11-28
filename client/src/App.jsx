import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import WhatsAppIcon from './components/common/WhatsAppIcon';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import Header from './components/layout/Header';
import BottomNavigation from './components/layout/BottomNavigation';

// Screens
import DesignShowcaseScreen from './pages/DesignShowcaseScreen';
import WelcomeScreen from './pages/WelcomeScreen';
import HomeScreen from './pages/HomeScreen';
import AvailableCarsScreen from './pages/AvailableCarsScreen';
import VehicleDetailsScreen from './pages/VehicleDetailsScreen';
import BookingConfirmationScreen from './pages/BookingConfirmationScreen';
import CheckoutScreen from './pages/CheckoutScreen';
import CityRentalPage from './pages/CityRentalPage';
import OccasionBlogPage from './pages/OccasionBlogPage';
import { SEO_CITY_SLUGS } from './constants/nepalCities';
import AdminDashboard from './pages/AdminDashboard';
import {
  AboutUsPage,
  HowItWorksPage,
  ContactPage,
  FaqPage,
  TermsPage,
  PrivacyPage,
  CancellationPolicyPage
} from './pages/PublicInfoPages';

function AppContent() {
  const location = useLocation();
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isShowcase = location.pathname === '/showcase';
  const isWelcomeRoute = location.pathname === '/welcome';
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
  const isCheckoutRoute = location.pathname.startsWith('/checkout');
  const isInsideIframe = typeof window !== 'undefined' && window.self !== window.top;
  const showBottomNav = !isAdminRoute && !isShowcase && !isWelcomeRoute && !isAuthRoute && !isCheckoutRoute;

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F5F8FC]">
        <AdminDashboard />
      </div>
    );
  }

  if (isShowcase) {
    return (
      <div className="min-h-screen bg-[#F5F8FC]">
        <Header isMobileView={isMobileView} setIsMobileView={setIsMobileView} />
        <DesignShowcaseScreen />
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
              <div className="h-10 pt-2 px-6 flex items-center justify-between text-xs font-bold text-slate-800 select-none z-30 bg-[#10243A] text-white">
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
                title="Nepal Car Rental Mobile View"
              />
            </div>
          </div>
        </div>
      ) : (
        // Full Desktop View
        <div className="flex-1 flex flex-col justify-between">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/home" element={<HomeScreen />} />
              <Route path="/welcome" element={<WelcomeScreen />} />
              <Route path="/cars" element={<AvailableCarsScreen />} />
              <Route path="/explore-cars" element={<AvailableCarsScreen />} />
              <Route path="/cars/:id" element={<VehicleDetailsScreen />} />
              <Route path="/occasions/:occasionId" element={<OccasionBlogPage />} />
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
          </div>

          {showBottomNav && (
            <div className="md:hidden sticky bottom-0 z-40">
              <BottomNavigation />
            </div>
          )}

          {/* Floating WhatsApp Contact Button */}
          {!isCheckoutRoute && (
            <a
              href="https://wa.me/9779815769007?text=Hello%20Zenex%20Car%2C%20I%20would%20like%20to%20inquire%20about%20renting%20a%20car."
              target="_blank"
              rel="noopener noreferrer"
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
