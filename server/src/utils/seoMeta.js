const SITE_URL = 'https://nepalonwheel.com';
const DEFAULT_IMAGE = `${SITE_URL}/cars/creta.png`;

const CITY_NAMES = {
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

const STATIC_ROUTES = {
  '/': {
    title: 'Car Rental in Nepal | Self Drive Cars & Jeep Rental – Nepal On Wheel',
    description:
      'Looking for car rental in Nepal? Explore self-drive cars, SUVs, 4WD jeeps and chauffeur-driven vehicles with Nepal On Wheel. Book your ride today!',
    canonical: '/',
    robots: 'index, follow',
  },
  '/cars': {
    title: 'Explore Rental Cars in Nepal | Self Drive, Jeep & SUV Fleet — Nepal On Wheel',
    description:
      'Browse our full fleet of rental cars in Nepal: hatchbacks, sedans, 4WD jeeps, SUVs, EVs, and vans for self drive or with driver across Kathmandu, Pokhara, and Chitwan.',
    canonical: '/cars',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Nepal On Wheel | Trusted Car Rental in Nepal',
    description:
      'Learn about Nepal On Wheel — providing insured self drive car rental, jeep & SUV rental, and licensed chauffeur services across Kathmandu, Pokhara, Chitwan, and all major cities in Nepal.',
    canonical: '/about',
    robots: 'index, follow',
  },
  '/how-it-works': {
    title: 'How Car Rental Works in Nepal | Easy 4-Step Booking — Nepal On Wheel',
    description:
      'See how easy it is to book self drive or chauffeur-driven car rental in Nepal. Choose your vehicle, verify documents, pick up at Kathmandu airport or city hub, and drive.',
    canonical: '/how-it-works',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Contact Nepal On Wheel | 24/7 Car Rental Support & Dispatch',
    description:
      'Contact Nepal On Wheel for car rental in Kathmandu, Pokhara, Chitwan, airport transfer bookings, corporate fleets, and 24/7 roadside assistance across Nepal.',
    canonical: '/contact',
    robots: 'index, follow',
  },
  '/faq': {
    title: 'Car Rental in Nepal FAQs | Pricing, Documents & Airport Pickup — Nepal On Wheel',
    description:
      'Find answers about self drive requirements, security deposits, fuel policies, jeep & SUV rental rates, and Kathmandu airport transfer with Nepal On Wheel.',
    canonical: '/faq',
    robots: 'index, follow',
  },
  '/terms': {
    title: 'Terms & Conditions | Nepal On Wheel Rental Agreement',
    description:
      'Read the official terms and conditions for renting self drive cars, SUVs, jeeps, and chauffeur-driven vehicles from Nepal On Wheel Pvt. Ltd.',
    canonical: '/terms',
    robots: 'index, follow',
  },
  '/privacy': {
    title: 'Privacy Policy | Nepal On Wheel',
    description:
      'How Nepal On Wheel collects, uses, and protects your personal information and verification documents for car rental bookings in Nepal.',
    canonical: '/privacy',
    robots: 'index, follow',
  },
  '/cancellation-policy': {
    title: 'Cancellation & Refund Policy | Nepal On Wheel',
    description:
      "Review Nepal On Wheel's cancellation rules, refund timelines, and booking modification guidelines for car rentals across Nepal.",
    canonical: '/cancellation-policy',
    robots: 'index, follow',
  },
  '/blog': {
    title: 'Nepal Car Rental Blog & Road Trip Guides | Nepal On Wheel',
    description:
      'Practical guides on car rental in Nepal, self-drive requirements, Kathmandu to Pokhara road trips, 4WD jeep mountain tours, airport pickup tips, and vehicle selection.',
    canonical: '/blog',
    robots: 'index, follow',
  },
  '/jeep-rental-nepal': {
    title: 'Jeep Rental in Nepal | 4WD Scorpio & Fortuner Hire – Nepal On Wheel',
    description:
      'Hire reliable 4WD jeeps and SUVs in Nepal for Mustang, Jomsom, Nagarkot, and mountain highway tours. Book Scorpio 4x4 or Toyota Fortuner with driver via WhatsApp.',
    canonical: '/jeep-rental-nepal',
    robots: 'index, follow',
  },
  '/suv-rental-nepal': {
    title: 'SUV Rental in Nepal | Hyundai Creta, Fortuner & EV SUVs – Nepal On Wheel',
    description:
      'Rent spacious SUVs in Nepal for family trips, corporate travel, and highway tours. Choose Hyundai Creta, Kia Seltos, Toyota Fortuner, or BYD Atto 3 EV.',
    canonical: '/suv-rental-nepal',
    robots: 'index, follow',
  },
  '/self-drive-car-rental-nepal': {
    title: 'Self Drive Car Rental in Nepal | Hatchbacks, EVs & SUVs – Nepal On Wheel',
    description:
      'Rent a self-drive car in Nepal with flexible daily, weekly, and monthly options. Choose clean hatchbacks, EVs, and SUVs across Kathmandu, Lalitpur, Bhaktapur, and more.',
    canonical: '/self-drive-car-rental-nepal',
    robots: 'index, follow',
  },
  '/airport-transfer-kathmandu': {
    title: 'Airport Transfer Kathmandu (TIA) | 24/7 Pickup & Drop – Nepal On Wheel',
    description:
      'Pre-book private Kathmandu airport transfer at Tribhuvan International Airport (TIA). Reliable 24/7 pickup and drop-off to Thamel, Lazimpat, Patan, Bhaktapur, and Pokhara.',
    canonical: '/airport-transfer-kathmandu',
    robots: 'index, follow',
  },
  '/tourist-vehicle-rental-nepal': {
    title: 'Tourist Vehicle Rental Nepal | Private Cars, Jeeps & Vans – Nepal On Wheel',
    description:
      'Hire private tourist vehicles in Nepal with experienced drivers. Book clean cars, SUVs, 4WD jeeps, and Toyota Hiace vans for Kathmandu, Pokhara, Chitwan, Lumbini, and Mustang.',
    canonical: '/tourist-vehicle-rental-nepal',
    robots: 'index, follow',
  },
};

const ALIAS_CANONICALS = {
  '/home': '/',
  '/explore-cars': '/cars',
  '/terms-and-conditions': '/terms',
  '/privacy-policy': '/privacy',
  '/refund-policy': '/cancellation-policy',
};

const NOINDEX_PREFIXES = [
  '/admin',
  '/checkout',
  '/booking-confirmation',
  '/showcase',
  '/welcome',
  '/login',
  '/register',
  '/profile',
  '/bookings',
  '/dashboard',
  '/customer',
  '/favorites',
];

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function slugToTitle(slug = '') {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getRouteSeoMeta(rawPath = '/') {
  const cleanPath = (rawPath || '/').split('?')[0].replace(/\/+$/, '') || '/';

  // Private / transactional routes -> noindex, nofollow
  if (NOINDEX_PREFIXES.some((prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`))) {
    return {
      title: 'Nepal On Wheel',
      description: 'Private page — Nepal On Wheel car rental platform.',
      canonical: `${SITE_URL}${cleanPath}`,
      robots: 'noindex, nofollow',
      image: DEFAULT_IMAGE,
      type: 'website',
    };
  }

  // Alias routes point canonical to primary URL
  const effectivePath = ALIAS_CANONICALS[cleanPath] || cleanPath;
  if (STATIC_ROUTES[effectivePath]) {
    const s = STATIC_ROUTES[effectivePath];
    return {
      title: s.title,
      description: s.description,
      canonical: s.canonical === '/' ? `${SITE_URL}/` : `${SITE_URL}${s.canonical}`,
      robots: s.robots,
      image: DEFAULT_IMAGE,
      type: 'website',
    };
  }

  // City landing pages (/car-rental-kathmandu or /car-rental/kathmandu)
  const cityMatch =
    cleanPath.match(/^\/car-rental-([a-z0-9-]+)$/i) ||
    cleanPath.match(/^\/car-rental\/([a-z0-9-]+)$/i);
  if (cityMatch) {
    const slug = cityMatch[1].toLowerCase();
    const cityName = CITY_NAMES[slug] || slugToTitle(slug);
    const shortCity = cityName.split('(')[0].trim();
    const canonicalPath = `/car-rental-${slug}`;
    return {
      title: `Car Rental in ${shortCity}, Nepal | Self Drive, SUV & With Driver — Nepal On Wheel`,
      description: `Rent a car in ${cityName}, Nepal. Affordable self-drive cars, jeep & 4WD SUV rental, and car rental with driver from NPR 3,800/day. Instant booking with Nepal On Wheel.`,
      canonical: `${SITE_URL}${canonicalPath}`,
      robots: 'index, follow',
      image: DEFAULT_IMAGE,
      type: 'website',
    };
  }

  // Occasion guide pages (/occasions/:slug)
  const occasionMatch = cleanPath.match(/^\/occasions\/([a-z0-9-]+)$/i);
  if (occasionMatch) {
    const slug = occasionMatch[1].toLowerCase();
    const label = slugToTitle(slug);
    const occasionImageMap = {
      events: '/occasions/events.jpg',
      pilgrimage: '/occasions/pilgrimage.jpg',
      'group-travel': '/occasions/group-travel.jpg',
      'medical-travel': '/occasions/medical-travel.jpg',
      photoshoot: '/occasions/photoshoot.jpg',
    };
    const imgPath = occasionImageMap[slug] || `/occasions/${slug}.png`;
    return {
      title: `${label} Car Rental in Nepal | Self Drive & With Driver — Nepal On Wheel`,
      description: `Book reliable ${label.toLowerCase()} car rental in Nepal with Nepal On Wheel. Clean SUVs, sedans, vans, and professional drivers at transparent NPR rates.`,
      canonical: `${SITE_URL}/occasions/${slug}`,
      robots: 'index, follow',
      image: `${SITE_URL}${imgPath}`,
      type: 'article',
    };
  }

  // Blog guide pages (/blog/:slug)
  const blogMatch = cleanPath.match(/^\/blog\/([a-z0-9-]+)$/i);
  if (blogMatch) {
    const slug = blogMatch[1].toLowerCase();
    const titleText = slugToTitle(slug);
    return {
      title: `${titleText} | Nepal On Wheel Blog`,
      description: `Read ${titleText.toLowerCase()} from Nepal On Wheel — practical guidance on car rental, routes, vehicles, and travel tips across Nepal.`,
      canonical: `${SITE_URL}/blog/${slug}`,
      robots: 'index, follow',
      image: DEFAULT_IMAGE,
      type: 'article',
    };
  }

  // Vehicle detail pages (/cars/:slug)
  const vehicleMatch = cleanPath.match(/^\/cars\/([a-z0-9-]+)$/i);
  if (vehicleMatch) {
    const slug = vehicleMatch[1].toLowerCase();
    const vehicleName = slugToTitle(slug);
    return {
      title: `${vehicleName} Rental in Nepal | Self Drive & With Driver — Nepal On Wheel`,
      description: `Rent ${vehicleName} in Nepal with Nepal On Wheel. Available for self drive and with experienced driver across Kathmandu, Pokhara, Chitwan, and highways.`,
      canonical: `${SITE_URL}/cars/${slug}`,
      robots: 'index, follow',
      image: DEFAULT_IMAGE,
      type: 'website',
    };
  }

  return {
    title: STATIC_ROUTES['/'].title,
    description: STATIC_ROUTES['/'].description,
    canonical: `${SITE_URL}/`,
    robots: 'index, follow',
    image: DEFAULT_IMAGE,
    type: 'website',
  };
}

export function injectSeoIntoHtml(html, rawPath) {
  const meta = getRouteSeoMeta(rawPath);
  const t = escapeHtml(meta.title);
  const d = escapeHtml(meta.description);
  const c = escapeHtml(meta.canonical);
  const r = escapeHtml(meta.robots);
  const img = escapeHtml(meta.image);
  const type = escapeHtml(meta.type);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${t}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${d}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${r}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${c}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${t}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${d}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${c}" />`)
    .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${type}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${img}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${t}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${d}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${img}" />`);
}
