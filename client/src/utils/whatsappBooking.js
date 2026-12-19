export const WHATSAPP_NUMBER = '9779815769007';

export const BOOKING_TIME_OPTIONS = [
  '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
  '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM',
];

const ROUTE_PRICING_TABLE = [
  { cities: ['kathmandu', 'pokhara'], fee: 3500, distance: '~200 km' },
  { cities: ['kathmandu', 'chitwan (bharatpur)'], fee: 3000, distance: '~165 km' },
  { cities: ['kathmandu', 'lumbini'], fee: 4500, distance: '~285 km' },
  { cities: ['kathmandu', 'nagarkot'], fee: 1500, distance: '~32 km' },
  { cities: ['kathmandu', 'dhulikhel'], fee: 1500, distance: '~30 km' },
  { cities: ['kathmandu', 'lalitpur'], fee: 500, distance: '~10 km' },
  { cities: ['kathmandu', 'bhaktapur'], fee: 500, distance: '~15 km' },
  { cities: ['kathmandu', 'hetauda'], fee: 3000, distance: '~130 km' },
  { cities: ['kathmandu', 'janakpur'], fee: 4000, distance: '~225 km' },
  { cities: ['kathmandu', 'bardibas'], fee: 3500, distance: '~195 km' },
  { cities: ['kathmandu', 'lahan'], fee: 4500, distance: '~270 km' },
  { cities: ['kathmandu', 'rajbiraj'], fee: 5000, distance: '~305 km' },
  { cities: ['kathmandu', 'gaighat'], fee: 4500, distance: '~260 km' },
  { cities: ['kathmandu', 'damak'], fee: 6500, distance: '~415 km' },
  { cities: ['kathmandu', 'birtamode'], fee: 7000, distance: '~450 km' },
  { cities: ['kathmandu', 'birgunj'], fee: 4000, distance: '~230 km' },
  { cities: ['kathmandu', 'butwal'], fee: 4500, distance: '~265 km' },
  { cities: ['kathmandu', 'biratnagar'], fee: 6500, distance: '~390 km' },
  { cities: ['kathmandu', 'dharan'], fee: 6500, distance: '~380 km' },
  { cities: ['kathmandu', 'itahari'], fee: 6500, distance: '~375 km' },
  { cities: ['kathmandu', 'ilam'], fee: 7500, distance: '~490 km' },
  { cities: ['kathmandu', 'nepalgunj'], fee: 7000, distance: '~510 km' },
  { cities: ['kathmandu', 'dhangadhi'], fee: 8000, distance: '~640 km' },
  { cities: ['kathmandu', 'mustang (jomsom)'], fee: 8500, distance: '~360 km' },
  { cities: ['pokhara', 'mustang (jomsom)'], fee: 6000, distance: '~160 km' },
  { cities: ['pokhara', 'chitwan (bharatpur)'], fee: 3000, distance: '~145 km' },
  { cities: ['pokhara', 'lumbini'], fee: 3500, distance: '~200 km' },
  { cities: ['pokhara', 'butwal'], fee: 3000, distance: '~165 km' },
];

export function getRoutePricing(pickupLocation, dropoffLocation) {
  const from = (pickupLocation || '').trim().toLowerCase();
  const to = (dropoffLocation || '').trim().toLowerCase();

  if (!from || !to || from === to) {
    return { fee: 0, distance: null, label: 'Local / Round Trip' };
  }

  const matched = ROUTE_PRICING_TABLE.find(
    (r) =>
      (r.cities[0] === from && r.cities[1] === to) ||
      (r.cities[1] === from && r.cities[0] === to)
  );

  if (matched) {
    return {
      fee: matched.fee,
      distance: matched.distance,
      label: `Route Fee (${pickupLocation} → ${dropoffLocation} • ${matched.distance})`,
    };
  }

  return {
    fee: 2500,
    distance: null,
    label: `Inter-city Route Fee (${pickupLocation} → ${dropoffLocation})`,
  };
}

export function calculateDays(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function buildWhatsAppBookingUrl({
  vehicleName,
  rentalType,
  pickupLocation,
  dropoffLocation,
  startDate,
  endDate,
  pickupTime,
  returnTime,
  durationDays,
  dailyRate,
  routeLabel,
  intercityFee,
  totalPrice,
}) {
  const modeLabel = rentalType === 'self_drive' ? 'Self Drive' : 'With Driver';
  const lines = [
    'Hello Nepal On Wheel, I would like to book a vehicle:',
    '',
    `Vehicle: ${vehicleName || 'Selected Vehicle'}`,
    `Mode: ${modeLabel}`,
    `Pickup Location: ${pickupLocation}`,
    `Drop-off Location: ${dropoffLocation}`,
    `Pickup: ${startDate} at ${pickupTime}`,
    `Return: ${endDate} at ${returnTime}`,
    `Duration: ${durationDays} ${durationDays === 1 ? 'Day' : 'Days'} (NPR ${dailyRate.toLocaleString()}/day)`,
    ...(intercityFee > 0 ? [`${routeLabel || 'Route Fee'}: NPR ${intercityFee.toLocaleString()}`] : []),
    `Estimated Total: NPR ${totalPrice.toLocaleString()}`,
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
