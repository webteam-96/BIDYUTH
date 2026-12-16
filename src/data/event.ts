// Single source of truth for all site content.
// Anything marked PLACEHOLDER needs real content before launch.

export type Phase = {
  id: string;
  label: string;
  /** ISO datetime (IST). null = open-ended (regular). */
  deadline: string | null;
  /** ISO datetime the phase opens (used only for open-ended phases). */
  startsAt?: string;
  /** Fee in INR incl. GST. null = to be announced. */
  price: number | null;
  deadlineLabel: string;
  /** Force this phase active regardless of today's date. */
  activeOverride?: boolean;
};

export const URLS = {
  REGISTRATION_URL: 'https://kaizenevents.live/register/bbb-bidyuth-2027',
  TRAVEL_STAY_URL: 'https://events.groupla.online/event-register/bbb-bidyuth-2027',
  SPONSORSHIP_URL: 'https://kaizenevents.live/register/bbb-bidyuth-2027-sponsorship-form',
  PARTNER_EMAIL: 'mailto:cec-directorevents@bbb-india.com?subject=Bidyuth%202027%20Partner%20Enquiry',
  PODCAST_PLAYLIST_URL: 'https://www.youtube.com/playlist?list=PLFblXQJmblAk',
  PODCAST_ZOOM_URL: 'https://us06web.zoom.us/j/86904548628?pwd=cibBi0E6HsigVSzJ7YUD7v8sySHwpW.1',
  // PLACEHOLDER: Kaizen Events app store links
  APP_ANDROID: '#',
  APP_IOS: '#',
  MAPS_LINK: 'https://www.google.com/maps/search/?api=1&query=White+Petals+Palace+Grounds+Bengaluru',
  MAPS_EMBED: 'https://www.google.com/maps?q=White+Petals,+Palace+Grounds,+Bengaluru&output=embed',
};

export const EVENT = {
  name: 'BIDYUTH',
  year: '2027',
  fullName: 'Bidyuth 2027',
  organiser: 'Forum of Business By Brahmins',
  organiserShort: 'BBB',
  tagline: 'The flagship event of BBB',
  dateLabel: '29th & 30th January 2027',
  dateShort: '29–30 JAN 2027',
  venue: 'White Petals, Palace Grounds',
  city: 'Bengaluru',
  venueFull: 'White Petals, Palace Grounds, Bengaluru',
  logos: {
    // cut from the brand deck JPG; swap for vector files when available
    bidyuth: './logos/bidyuth.svg',
    bidyuthWhite: './logos/bidyuth-white.svg',
    // white variant only recolours the registered mark for dark backgrounds
    bbb: './logos/bbb.webp',
    bbbWhite: './logos/bbb-white.webp',
    kaizen: './logos/kaizen.svg',
  },
};

export const NAV = {
  links: [
    { label: 'About', href: '#about' },
    { label: 'Highlights', href: '#highlights' },
    { label: 'Podcast', href: '#podcast' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Speakers', href: '#speakers' },
    { label: 'Schedule', href: '#schedule' },
    { label: 'Venue', href: '#venue' },
    { label: 'Partner', href: '#partner' },
    // outside booking form; bidyuth.com/travel&stay redirects to the same page (vercel.json)
    { label: 'Travel & Stay', href: URLS.TRAVEL_STAY_URL },
    { label: 'Committee', href: '#committee' },
    { label: 'FAQ', href: '#faq' },
  ],
  cta: 'Register',
};

export const PRELOADER = { label: 'Charging', aria: 'Loading Bidyuth 2027' };

export const HERO = {
  meta: ['White Petals, Palace Grounds, Bengaluru', 'Flagship event of BBB'],
  cta: 'Register Now',
  countdownLabel: { eb1: 'Early bird ends in', eb2: 'Second deadline ends in' } as Record<string, string>,
  date: { range: '29–30', monthYear: 'January 2027', iso: '2027-01-29' },
};

/** brand tagline band under the hero (from the BIDYUTH logo lockup) */
export const BAND = ['Business', 'Bonding', 'Beyond'];

export const MARQUEE = ['3000+ DELEGATES', '23 CITIES', '14 STATES', '2 DAYS', 'PALACE GROUNDS'];

export const ABOUT = {
  label: 'About',
  // words flagged `hl` get the tangerine spark underline
  // gist of the About page letter (src/data/legal.ts ABOUT_PAGE)
  lead: 'Bidyuth 2027 is a two-day business conclave and a convergence of minds, ideas and opportunities.',
  body: '3000+ business owners from 23 cities and 14 states meet at Palace Grounds to gain strategic insights, meet new partners and clients, and power their business for the future. Get charged.',
  readMore: { label: 'More about Bidyuth', href: 'about.html' },
};

export const STATS = {
  title: 'One current across India',
  items: [
    { value: 3000, suffix: '+', label: 'Delegates' },
    { value: 23, suffix: '', label: 'Cities' },
    { value: 14, suffix: '', label: 'States' },
    { value: 2, suffix: '', label: 'Days' },
  ],
  hub: 'Bengaluru',
  // PLACEHOLDER: replace with the actual 23 participating cities. [lon, lat]
  cities: [
    { name: 'Bengaluru', at: [77.59, 12.97] },
    { name: 'Mumbai', at: [72.88, 19.07] },
    { name: 'Delhi', at: [77.2, 28.6] },
    { name: 'Chennai', at: [80.27, 13.08] },
    { name: 'Hyderabad', at: [78.47, 17.38] },
    { name: 'Kolkata', at: [88.36, 22.57] },
    { name: 'Pune', at: [73.86, 18.52] },
    { name: 'Ahmedabad', at: [72.57, 23.02] },
    { name: 'Jaipur', at: [75.8, 26.9] },
    { name: 'Lucknow', at: [80.95, 26.85] },
    { name: 'Bhopal', at: [77.4, 23.26] },
    { name: 'Nagpur', at: [79.09, 21.15] },
    { name: 'Mysuru', at: [76.64, 12.3] },
    { name: 'Mangaluru', at: [74.86, 12.91] },
    { name: 'Hubballi', at: [75.12, 15.36] },
    { name: 'Kochi', at: [76.27, 9.93] },
    { name: 'Thiruvananthapuram', at: [76.94, 8.52] },
    { name: 'Coimbatore', at: [76.96, 11.0] },
    { name: 'Visakhapatnam', at: [83.22, 17.69] },
    { name: 'Bhubaneswar', at: [85.82, 20.3] },
    { name: 'Guwahati', at: [91.74, 26.14] },
    { name: 'Chandigarh', at: [76.78, 30.73] },
    { name: 'Indore', at: [75.86, 22.72] },
  ] as { name: string; at: [number, number] }[],
  // Source: BBB statewise chapters sheet. left/right = which column the card sits in on the map
  chapters: [
    { state: 'Rajasthan', chapters: 1, members: 41, side: 'left' },
    { state: 'Gujarat', chapters: 2, members: 99, side: 'left' },
    { state: 'Maharashtra', chapters: 7, members: 288, side: 'left' },
    { state: 'Goa', chapters: 3, members: 117, side: 'left' },
    { state: 'Karnataka', chapters: 35, members: 1694, side: 'left' },
    { state: 'Tamil Nadu', chapters: 30, members: 1285, side: 'left' },
    { state: 'Kerala', chapters: 4, members: 123, side: 'left' },
    { state: 'Haryana', chapters: 1, members: 37, side: 'right' },
    { state: 'Delhi', chapters: 2, members: 74, side: 'right' },
    { state: 'Uttar Pradesh', chapters: 1, members: 52, side: 'right' },
    { state: 'Chhattisgarh', chapters: 1, members: 51, side: 'right' },
    { state: 'Odisha', chapters: 2, members: 83, side: 'right' },
    { state: 'Telangana', chapters: 8, members: 231, side: 'right' },
    { state: 'Andhra Pradesh', chapters: 3, members: 107, side: 'right' },
  ] as { state: string; chapters: number; members: number; side: 'left' | 'right' }[],
};

export const FEATURES = {
  label: 'Highlights',
  title: 'Plugged in from',
  titleAccent: 'minute one',
  // event highlights shown as cards
  items: [
    { title: 'Live KYT sessions', body: 'KYT sessions run live with members from 23 cities and 14 states.' },
    { title: 'Quality speakers', body: 'Talks by business leaders and achievers from across the community.' },
    { title: 'Business transactions', body: 'Real referrals and deals passed between members over both days.' },
    { title: 'Networking', body: 'Two days with 3000+ business owners under one roof.' },
  ] as { title: string; body: string }[],
};

export const PODCAST = {
  label: 'Podcast',
  title: 'Bidyuth Bytes.',
  titleAccent: 'Tune into the buzz.',
  time: '5:00 PM to 6:00 PM IST',
  frequency: 'Live every day on Zoom',
  body: 'Join the daily podcast live on Zoom, or catch up on the episodes on YouTube.',
  zoomCta: 'Join Zoom Meeting',
  youtubeCta: 'Watch on YouTube',
  poster: {
    src: './podcast/bidyuth-bytes.webp',
    alt: 'Bidyuth Bytes podcast poster. Topic: Stalls, Travel and More. Guests: Sri. Vinay Prashant, Sri. Santhanam Bhaskaran and Sri. Nagendra Prasad. Moderators: Sri Shreenivas Badada and Smt. Raksha Karpoor.',
  },
};

/**
 * When early bird ends, every register button becomes "back soon" by itself while the form's price is updated.
 * Set `reopened` to true once the form is live again at the new price.
 */
export const REGISTRATION_PAUSE = {
  from: '2026-12-15T23:59:59+05:30',
  reopened: true,
  cta: 'Form will be back soon',
  ctaShort: 'Back soon',
  ctaTiny: 'Soon',
};

export const PRICING = {
  label: 'Pricing',
  title: 'Registration',
  titleAccent: 'charges',
  sub: { eb1: 'Early bird pricing · all fees incl. GST' } as Record<string, string>,
  subDefault: 'All fees incl. GST',
  closed: 'Closed',
  activeLabel: 'Live now',
  upcoming: 'Next',
  endsIn: 'Ends in',
  cta: 'Register Now',
  phases: [
    { id: 'eb1', label: 'Early Bird', deadline: '2026-12-15T23:59:59+05:30', deadlineLabel: 'On or before 15 Dec 2026', price: 3555 },
    { id: 'eb2', label: 'Second Deadline', deadline: '2026-12-31T23:59:59+05:30', deadlineLabel: 'On or before 31 Dec 2026', price: 4555 },
    { id: 'regular', label: 'Regular / Actual', deadline: null, startsAt: '2027-01-01T00:00:00+05:30', deadlineLabel: 'From 1 Jan 2027, incl. spot registration', price: 6999 },
  ] as Phase[],
  tba: 'To be announced',
};

export const SPEAKERS = {
  label: 'Speakers',
  // flip to true once real speakers are in `items`
  ready: false,
  comingSoon: 'The speaker line-up will be announced here soon.',
  mobileTitle: 'Speakers announcing soon',
  title: 'Voices with',
  titleAccent: 'Voltage',
  // PLACEHOLDER: 6 speaker cards
  items: Array.from({ length: 6 }, () => ({
    name: 'Announcing soon',
    image: '' as string, // PLACEHOLDER: photo path (WebP/AVIF)
    srcSet: '' as string, // PLACEHOLDER: e.g. 'speaker-480.webp 480w, speaker-800.webp 800w'
  })),
};

// the Speakers section is hidden until the line-up is announced, so drop its nav link too
if (!SPEAKERS.ready) NAV.links.splice(NAV.links.findIndex((l) => l.href === '#speakers'), 1);

export const SCHEDULE = {
  label: 'Schedule',
  title: 'Two days.',
  titleAccent: 'Full charge.',
  // flip to true once the real agenda is in `days`
  ready: false,
  comingSoon: "The speaker line-up and the two days' agenda will be published here soon.",
  placeholderNote: 'Tentative agenda. Final timings to be announced.',
  tablistLabel: 'Event days',
  detailPlaceholder: 'Session details to be announced.', // PLACEHOLDER per-session details
  // PLACEHOLDER agenda
  days: [
    {
      id: 'd1',
      tab: 'Day 1',
      date: '29 Jan 2027',
      sessions: [
        { time: '08:00', title: 'Registration & QR badge check-in', type: 'Arrival' },
        { time: '10:00', title: 'Inauguration', type: 'Main stage' },
        { time: '11:30', title: 'Keynote: TBA', type: 'Keynote' },
        { time: '13:00', title: 'Lunch & networking', type: 'Networking' },
        { time: '14:30', title: 'KYT Session, live on the LED wall', type: 'KYT' },
        { time: '17:00', title: 'Stall walk & partner showcase', type: 'Expo' },
        { time: '19:30', title: 'Evening networking', type: 'Networking' },
      ],
    },
    {
      id: 'd2',
      tab: 'Day 2',
      date: '30 Jan 2027',
      sessions: [
        { time: '09:00', title: 'Morning KYT appointments', type: 'KYT' },
        { time: '11:00', title: 'Keynote: TBA', type: 'Keynote' },
        { time: '12:30', title: 'Panel: TBA', type: 'Panel' },
        { time: '13:30', title: 'Lunch & networking', type: 'Networking' },
        { time: '15:00', title: 'Awards: top giver, receiver, chapter, zone', type: 'Main stage' },
        { time: '17:00', title: 'Valedictory', type: 'Main stage' },
      ],
    },
  ],
};

export const VENUE = {
  label: 'Venue',
  region: 'Karnataka',
  big: 'PALACE GROUNDS',
  city: 'Bengaluru',
  body: 'One of Bengaluru’s grandest event grounds: open, central and built for crowds of thousands.',
  address: 'White Petals, Palace Grounds, Jayamahal Road, Vasanth Nagar, Bengaluru, Karnataka',
  mapsCta: 'Open in Google Maps',
  // Wikimedia Commons, CC BY-SA: keep the credits visible on the page
  photosLabel: 'Venue photos',
  images: [
    { src: './venue/palace-front-1600.webp', srcSet: './venue/palace-front-800.webp 800w, ./venue/palace-front-1600.webp 1600w', alt: 'Bangalore Palace front facade and gardens', credit: { who: 'Basavarajmin21', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:BENGALURU_PALACE_FRONT.jpg' } },
    { src: './venue/palace-lawn-1600.webp', srcSet: './venue/palace-lawn-800.webp 800w, ./venue/palace-lawn-1600.webp 1600w', alt: 'Bangalore Palace seen across the lawn', credit: { who: 'Shubham Shah', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Bengaluru_Palace_Front_part.jpg' } },
    { src: './venue/palace-tower-1600.webp', srcSet: './venue/palace-tower-800.webp 800w, ./venue/palace-tower-1600.webp 1600w', alt: 'Turrets and ivy-covered walls of Bangalore Palace', credit: { who: 'Sankalp Varshney', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Bangalore_Palace,_Bangalore.JPG' } },
  ],
};

/** Stall booking goes live at the opening event; until then the site shows coming soon (website only, the server is not gated). */
export const STALLS_OPEN_AT = '2026-12-10T21:30:00+05:30';

export const PARTNERS = {
  label: 'Partner',
  title: 'Plug your brand',
  titleAccent: 'into 3000+ businesses',
  cta: 'Enquire Now',
  mailCta: 'Connect for details',
  comingSoon: 'Partner enquiries will open here soon.',
  items: [
    { title: 'Stalls', body: 'Multiple categories and sizes on the expo floor, right in the delegate flow.', href: 'stalls.html', opensAt: STALLS_OPEN_AT },
    { title: 'Travel & Stay', body: 'Travel and hotel stay arrangements for delegates coming to Bengaluru.', href: null }, // no button: the booking link lives in the nav
    { title: 'Digital & Physical Presence', body: 'On-screen visibility on the main LED wall plus on-ground branding.', href: URLS.PARTNER_EMAIL },
    { title: 'Sponsorship', body: 'Packages with headline branding, stage mentions and delegate benefits.', href: URLS.SPONSORSHIP_URL },
  ],
};

export const APP = {
  title: 'Exclusive to',
  titleAccent: 'registered delegates.',
  body: 'Your whole event in one app. Find people, book KYT slots, flash your badge and swap cards.',
  badge: 'Powered by Kaizen Events',
  chips: ['Participants', 'KYT', 'QR Badge', 'Gallery', 'Business Cards'],
  screens: [
    { title: 'Participants', line: 'Browse every registered delegate' },
    { title: 'KYT', line: 'Book one-to-one slots' },
    { title: 'QR Badge', line: 'Scan at entry, kit and meals' },
    { title: 'Business Cards', line: 'Exchange cards with a tap' },
  ],
};

export const TECH = {
  label: 'Official Technology Partner',
  name: 'Kaizen Infotech Solutions Pvt. Ltd.',
  url: 'https://www.kaizeninfotech.com',
  cta: 'Visit website',
};

export const FAQ = {
  label: 'FAQ',
  title: 'Questions,',
  titleAccent: 'answered',
  items: [
    // Source: committee FAQ list (owner: Shreenivas Badada). Unanswered/TBD items omitted until finalised.
    { q: 'Can I get a refund if I cancel due to unforeseen or emergency circumstances?', a: 'No. Registrations are non-refundable.' },
    { q: 'Is there a dress code for the conclave?', a: 'Business formals.' },
    { q: 'Can I bring a family member or business team member to help with my stall?', a: 'Bidyuth is a members-only event. Anyone coming to support your stall must register separately as a visitor to use the venue facilities. Stay is not arranged for anyone; each person plans their own.' },
    { q: 'What safety measures are in place at the venue?', a: 'The venue is in the heart of the city. A Health Corner will support basic medical needs.' },
    { q: 'What is the check-in and check-out time?', a: 'Both days start with breakfast in the morning, followed by lunch and high tea. Day 1 ends with dinner; Day 2 closes with high tea.' },
    { q: 'Is transport arranged from the railway station or airport, including early arrivals?', a: 'No.' },
    { q: "If I don't stay at the venue, is transport support (cab service etc.) available?", a: 'No.' },
    { q: 'What does the registration fee include?', a: 'Day 1: two coffee/tea breaks with biscuits and cookies (AM & PM), buffet breakfast, lunch and dinner. Day 2: two coffee/tea breaks with biscuits and cookies (AM & PM), buffet breakfast and lunch.' },
    { q: 'Does the registration fee include lodging?', a: 'No.' },
  ],
};

export const FINAL = {
  big: 'GET CHARGED.',
  sub: 'Get charged for business.',
  cta: 'Register Now',
};

export const COMMITTEE = {
  label: 'Event organising committee',
  ready: true,
  comingSoon: 'Committee members will be announced here soon.',
  // role shows under the name when set
  groups: [
    {
      title: 'Bidyuth Leadership',
      members: [
        { name: 'Sri. Ambarish Prasanna', role: 'Bidyuth Chairman' },
        { name: 'Sri. Shreenivas Badada', role: 'Bidyuth Secretary' },
        { name: 'Sri. Krishnan V', role: 'Bidyuth Treasurer' },
      ],
    },
    {
      title: 'BBB Trustees',
      members: [
        { name: 'Sri. Ananth Nagaraj', role: 'Founder & Managing Trustee' },
        { name: 'Dr. Subraya B M', role: 'Trustee' },
        { name: 'Sri. Shyam Sundar S', role: 'Trustee' },
      ],
    },
    {
      title: 'BBB Governing Council',
      members: [
        { name: 'Sri. A R N Murthy', role: 'Governing Council Chairman' },
        { name: 'Dr. Subraya B M', role: 'Trustee' },
        { name: 'Sri. Shyam Sundar S', role: 'Trustee' },
        { name: 'Sri. Vinay Prashant', role: 'Governing Council Member' },
      ],
    },
    {
      title: 'BBB Central Executive Committee',
      members: [
        { name: 'Sri. Vinay Prashant', role: 'CEC Chairman' },
        { name: 'Sri. Ambarish Prasanna', role: 'CEC Secretary & Director - Ops' },
        { name: 'Sri. Krishnan V', role: 'Director, Finance' },
        { name: 'Sri. Devaprakash', role: 'Director, Learning & Development' },
        { name: 'Sri. Ravi Chandra', role: 'Director, Chapter Health, Grievance & POSH' },
        { name: 'Sri. Shreenivas Badada', role: 'Director, Events' },
        { name: 'Smt. Priya Raju', role: 'Director, Marketing and Communications' },
        { name: 'Sri. Bhargav Sundaram', role: 'Director, Strategic Partnerships and Business Growth' },
        { name: 'Sri. B N Narahari', role: 'Director, Information Technology' },
      ],
    },
    {
      title: 'Bidyuth 2027: Build-up Team',
      members: [
        { name: 'Kiran Narayanaa', role: 'Hospitality (then support in Promotion)' },
        { name: 'Bhaskaran Santanam', role: 'Travel Desk & Accommodation (then support in Promotion)' },
        { name: 'Balaji', role: 'Finance (then support in Promotion)' },
        { name: 'Murali Sridhar', role: 'Photography' },
        { name: 'Nagendra Prasad', role: 'Promotions' },
        { name: 'Pavana Kumar', role: 'Sponsors' },
        { name: 'ARN Murthy', role: 'Guest' },
        { name: 'Ravi Chandra', role: 'Venue & Logistics' },
      ],
    },
    {
      title: 'Bidyuth 2027: On the Day',
      members: [
        { name: 'Raghavendra', role: 'Registration (support in Promotion)' },
        { name: 'Vinay Prashant', role: 'Stalls' },
        { name: 'Priya Raju', role: 'Cultural (support in Hospitality)' },
        { name: 'A R N Murthy', role: 'Awards' },
        { name: 'Ambarish Prasanna', role: 'Program' },
        { name: 'Murali Sridhar', role: 'Stage (support in Promotion)' },
      ],
    },
    {
      title: 'SPOCs: Digital & Creativity',
      members: [
        { name: 'Raksha Karpoor', role: '' },
        { name: 'Anjali Deshmukh', role: '' },
        { name: 'Madhavi Koushik', role: '' },
        { name: 'Shalini Mukund', role: '' },
        { name: 'Anusha', role: '' },
        { name: 'Srivatsa', role: '' },
        { name: 'Udupi Web Solutions', role: '' },
        { name: 'Shreenivas Badada', role: '' },
        { name: 'Priya Raju Iyengar', role: '' },
        { name: 'Narendra Rao', role: 'Kaizen Infotech Solutions Pvt. Ltd.' },
      ],
    },
  ] as { title: string; members: { name: string; role: string }[] }[],
};

export const CONTACT = {
  // PLACEHOLDER contacts + socials
  email: 'info@example.com',
  phone: '+91 00000 00000',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Facebook', href: '#' },
    { label: 'YouTube', href: '#' },
  ],
  backToTop: 'Back to top',
  contactLabel: 'Contact',
  followLabel: 'Follow',
  copyright: '© 2027 Forum of Business By Brahmins',
  footerNavLabel: 'Footer',
  techLabel: 'Designed & developed by',
};

/** Interface strings (screen-reader labels, controls). */
export const UI = {
  skip: 'Skip to content',
  comingSoon: 'Coming soon',
  navLabel: 'Primary',
  menuOpen: 'Menu',
  menuClose: 'Close',
  home: 'Bidyuth 2027 home',
  mobileBar: 'Register',
  countdownUnits: ['days', 'hrs', 'min', 'sec'],
  countdownAria: (d: number, h: number, m: number) => `${d} days ${h} hours ${m} minutes remaining`,
};

/** Footer links to the policy pages (file names match POLICIES ids in data/legal.ts). */
export const POLICY_LINKS = [
  { label: 'Privacy Policy', href: 'privacy.html' },
  { label: 'Terms & Conditions', href: 'terms.html' },
  { label: 'Refund Policy', href: 'refund.html' },
];
