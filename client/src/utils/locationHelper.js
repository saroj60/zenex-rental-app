import { NEPAL_CITIES } from '../constants/nepalCities';

function matchNepalCity(rawName) {
  if (!rawName) return null;
  const lower = rawName.toLowerCase();
  const exact = NEPAL_CITIES.find((c) => c.toLowerCase() === lower);
  if (exact) return exact;
  const partial = NEPAL_CITIES.find(
    (c) => lower.includes(c.split('(')[0].trim().toLowerCase()) || c.toLowerCase().includes(lower)
  );
  return partial || rawName;
}

export function detectCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,
            { headers: { Accept: 'application/json' } }
          );
          if (!res.ok) throw new Error('Reverse geocoding failed');
          const data = await res.json();
          const addr = data?.address || {};
          const rawCity =
            addr.city ||
            addr.town ||
            addr.municipality ||
            addr.village ||
            addr.county ||
            addr.state_district ||
            '';

          const matched = matchNepalCity(rawCity);
          if (!matched) {
            reject(new Error('Could not determine your city name.'));
            return;
          }
          resolve(matched);
        } catch {
          reject(new Error('Unable to look up your address. Please pick a city manually.'));
        }
      },
      (err) => {
        if (err.code === 1) {
          reject(new Error('Location permission denied. Please allow location access.'));
        } else {
          reject(new Error('Could not detect your current location.'));
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  });
}
