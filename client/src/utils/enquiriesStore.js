const ENQUIRIES_KEY = 'now_enquiries_v1';

export function getEnquiries() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEnquiries(list) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list));
  } catch {
    // ignore quota/private-mode errors
  }
}

export function addEnquiry(data) {
  const entry = {
    id: `ENQ-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: 'New',
    assignedVehicle: data.vehicle || '',
    followUpNote: '',
    ...data,
  };
  const current = getEnquiries();
  saveEnquiries([entry, ...current]);
  return entry;
}
