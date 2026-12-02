export const NEPAL_CITIES = [
  'Kathmandu',
  'Pokhara',
  'Lalitpur',
  'Bhaktapur',
  'Chitwan (Bharatpur)',
  'Lumbini',
  'Biratnagar',
  'Birgunj',
  'Janakpur',
  'Butwal',
  'Dharan',
  'Itahari',
  'Hetauda',
  'Nepalgunj',
  'Dhangadhi',
  'Mustang (Jomsom)',
  'Nagarkot',
  'Ilam',
  'Dhulikhel',
  'Lahan',
  'Rajbiraj',
  'Bardibas',
  'Damak',
  'Birtamode',
  'Gaighat',
  'Tribhuvan Airport (KTM)',
];

export const SEO_CITY_SLUGS = {
  kathmandu: 'Kathmandu',
  pokhara: 'Pokhara',
  lalitpur: 'Lalitpur',
  bhaktapur: 'Bhaktapur',
  chitwan: 'Chitwan (Bharatpur)',
  lumbini: 'Lumbini',
  biratnagar: 'Biratnagar',
  birgunj: 'Birgunj',
  janakpur: 'Janakpur',
  butwal: 'Butwal',
  dharan: 'Dharan',
  itahari: 'Itahari',
  hetauda: 'Hetauda',
  nepalgunj: 'Nepalgunj',
  dhangadhi: 'Dhangadhi',
  mustang: 'Mustang (Jomsom)',
  nagarkot: 'Nagarkot',
  ilam: 'Ilam',
  dhulikhel: 'Dhulikhel',
  lahan: 'Lahan',
  rajbiraj: 'Rajbiraj',
  bardibas: 'Bardibas',
  damak: 'Damak',
  birtamode: 'Birtamode',
  gaighat: 'Gaighat',
};

export function cityToSlug(cityName) {
  const base = (cityName || '').split('(')[0].trim().toLowerCase();
  return base.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function getCityFromSlug(slug) {
  const clean = (slug || '').toLowerCase().trim();
  if (SEO_CITY_SLUGS[clean]) return SEO_CITY_SLUGS[clean];
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Kathmandu';
}
