const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
const GSC_VERIFICATION = import.meta.env.VITE_GSC_VERIFICATION || '';

let gaInitialized = false;
const firedOnceKeys = new Set();

export function initAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Optional Google Search Console HTML meta verification tag
  if (GSC_VERIFICATION && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = GSC_VERIFICATION;
    document.head.appendChild(meta);
  }

  // Optional GA4 script injection (only loads when VITE_GA_MEASUREMENT_ID is set)
  if (!GA_MEASUREMENT_ID || gaInitialized) return;
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function trackPageView(path, title) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function' || !GA_MEASUREMENT_ID) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function' || !GA_MEASUREMENT_ID) return;
  window.gtag('event', eventName, params);
}

function trackOnce(key, eventName, params = {}) {
  if (firedOnceKeys.has(key)) return;
  firedOnceKeys.add(key);
  trackEvent(eventName, params);
}

export function trackBookingFormStart(formName = 'quick_enquiry') {
  trackOnce(`form_start_${formName}`, 'booking_form_start', { form_name: formName });
}

export function trackBookingFormSubmit(formName = 'quick_enquiry', rentalType = '') {
  trackEvent('booking_form_submit', { form_name: formName, rental_type: rentalType });
}

export function trackBookingSubmit(vehicleName = '', rentalType = '') {
  trackEvent('booking_form_submit', { vehicle_name: vehicleName, rental_type: rentalType });
}

export function trackBookingSuccess(bookingId = '', vehicleName = '') {
  trackOnce(`booking_success_${bookingId}`, 'booking_success', {
    booking_id: bookingId,
    vehicle_name: vehicleName,
  });
}

export function trackVehicleView(vehicleSlug = '', vehicleName = '', category = '') {
  if (!vehicleSlug) return;
  trackOnce(`vehicle_view_${vehicleSlug}`, 'vehicle_view', {
    vehicle_slug: vehicleSlug,
    vehicle_name: vehicleName,
    vehicle_category: category,
  });
}

export function trackQuoteRequest(rentalType = '', pickupLocation = '') {
  trackEvent('quote_request', { rental_type: rentalType, pickup_location: pickupLocation });
}

export function trackWhatsAppClick(source = 'floating_button', vehicleName = '') {
  trackEvent('whatsapp_click', { source, ...(vehicleName ? { vehicle_name: vehicleName } : {}) });
}

export function trackPhoneClick(source = 'site_link') {
  trackEvent('phone_click', { source });
}
