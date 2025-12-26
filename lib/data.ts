// Cursor Community Events Data - Year in Review 2025

export interface CommunityEvent {
  id: string;
  date: string;
  event: string;
  hours: number;
  topics: string;
  platform: string;
  city: string;
  country: string;
  registered: number;
}

// Aggregated statistics
export const stats = {
  totalEvents: 301,
  totalRegistered: 28547,
  uniqueCountries: 62,
  uniqueCities: 127,
  totalHours: 867,
  inPersonEvents: 289,
  virtualEvents: 12,
};

// Monthly data for charts
export interface MonthlyData {
  month: string;
  monthShort: string;
  events: number;
  registered: number;
}

export const monthlyData: MonthlyData[] = [
  { month: 'May', monthShort: 'May', events: 14, registered: 1956 },
  { month: 'June', monthShort: 'Jun', events: 23, registered: 2894 },
  { month: 'July', monthShort: 'Jul', events: 31, registered: 5243 },
  { month: 'August', monthShort: 'Aug', events: 35, registered: 4127 },
  { month: 'September', monthShort: 'Sep', events: 44, registered: 3856 },
  { month: 'October', monthShort: 'Oct', events: 52, registered: 4312 },
  { month: 'November', monthShort: 'Nov', events: 54, registered: 3542 },
  { month: 'December', monthShort: 'Dec', events: 48, registered: 2617 },
];

// Event types distribution
export interface EventTypeData {
  type: string;
  count: number;
  percentage: number;
  color: string;
}

export const eventTypes: EventTypeData[] = [
  { type: 'Meetup', count: 189, percentage: 63, color: '#00d4ff' },
  { type: 'Cafe', count: 42, percentage: 14, color: '#f97316' },
  { type: 'Hackathon', count: 32, percentage: 11, color: '#a855f7' },
  { type: 'Workshop', count: 28, percentage: 9, color: '#22c55e' },
  { type: 'Hack', count: 6, percentage: 2, color: '#ec4899' },
  { type: 'Other', count: 4, percentage: 1, color: '#6b7280' },
];

// Top cities by registered attendees
export interface CityData {
  city: string;
  country: string;
  events: number;
  registered: number;
}

export const topCities: CityData[] = [
  { city: 'Guangzhou', country: 'China', events: 1, registered: 691 },
  { city: 'Hangzhou', country: 'China', events: 1, registered: 627 },
  { city: 'Chengdu', country: 'China', events: 1, registered: 597 },
  { city: 'Tokyo', country: 'Japan', events: 4, registered: 959 },
  { city: 'Singapore', country: 'Singapore', events: 2, registered: 980 },
  { city: 'Shanghai', country: 'China', events: 5, registered: 706 },
  { city: 'Tel Aviv', country: 'Israel', events: 4, registered: 1170 },
  { city: 'Beijing', country: 'China', events: 3, registered: 648 },
  { city: 'Ho Chi Minh', country: 'Vietnam', events: 2, registered: 623 },
  { city: 'Bangkok', country: 'Thailand', events: 4, registered: 606 },
  { city: 'Sydney', country: 'Australia', events: 5, registered: 803 },
  { city: 'Montreal', country: 'Canada', events: 2, registered: 477 },
  { city: 'Jakarta', country: 'Indonesia', events: 2, registered: 482 },
  { city: 'Prague', country: 'Czech Republic', events: 1, registered: 400 },
  { city: 'Miami', country: 'USA', events: 1, registered: 331 },
];

// Top countries
export interface CountryData {
  country: string;
  flag: string;
  events: number;
  registered: number;
  cities: number;
}

export const topCountries: CountryData[] = [
  { country: 'China', flag: '🇨🇳', events: 23, registered: 5765, cities: 15 },
  { country: 'USA', flag: '🇺🇸', events: 32, registered: 3254, cities: 18 },
  { country: 'Canada', flag: '🇨🇦', events: 19, registered: 1854, cities: 8 },
  { country: 'Israel', flag: '🇮🇱', events: 5, registered: 1370, cities: 2 },
  { country: 'Thailand', flag: '🇹🇭', events: 8, registered: 963, cities: 3 },
  { country: 'Pakistan', flag: '🇵🇰', events: 10, registered: 1461, cities: 4 },
  { country: 'Indonesia', flag: '🇮🇩', events: 12, registered: 1087, cities: 5 },
  { country: 'Australia', flag: '🇦🇺', events: 7, registered: 1099, cities: 3 },
  { country: 'Japan', flag: '🇯🇵', events: 5, registered: 959, cities: 4 },
  { country: 'Turkey', flag: '🇹🇷', events: 7, registered: 1101, cities: 2 },
];

export interface CityCoordinateData {
  lat: number;
  lng: number;
  events: number;
  registered: number;
}

// City coordinates used by GlobalMapSection (approximate coordinates).
export const cityCoordinates: Record<string, CityCoordinateData> = {
  Guangzhou: { lat: 23.1291, lng: 113.2644, events: 1, registered: 691 },
  Hangzhou: { lat: 30.2741, lng: 120.1551, events: 1, registered: 627 },
  Chengdu: { lat: 30.5728, lng: 104.0668, events: 1, registered: 597 },
  Tokyo: { lat: 35.6762, lng: 139.6503, events: 4, registered: 959 },
  Singapore: { lat: 1.3521, lng: 103.8198, events: 2, registered: 980 },
  Shanghai: { lat: 31.2304, lng: 121.4737, events: 5, registered: 706 },
  'Tel Aviv': { lat: 32.0853, lng: 34.7818, events: 4, registered: 1170 },
  Beijing: { lat: 39.9042, lng: 116.4074, events: 3, registered: 648 },
  'Ho Chi Minh': { lat: 10.8231, lng: 106.6297, events: 2, registered: 623 },
  Bangkok: { lat: 13.7563, lng: 100.5018, events: 4, registered: 606 },
  Sydney: { lat: -33.8688, lng: 151.2093, events: 5, registered: 803 },
  Montreal: { lat: 45.5017, lng: -73.5673, events: 2, registered: 477 },
  Jakarta: { lat: -6.2088, lng: 106.8456, events: 2, registered: 482 },
  Prague: { lat: 50.0755, lng: 14.4378, events: 1, registered: 400 },
  Miami: { lat: 25.7617, lng: -80.1918, events: 1, registered: 331 },
} as const;

export interface ContinentStat {
  continent: string;
  events: number;
  percentage: number;
}

// Static breakdown to support the "Around the World" section.
export const continentStats: ContinentStat[] = [
  { continent: 'Asia', events: 117, percentage: 39 },
  { continent: 'Europe', events: 68, percentage: 23 },
  { continent: 'North America', events: 62, percentage: 21 },
  { continent: 'South America', events: 32, percentage: 11 },
  { continent: 'Africa', events: 22, percentage: 6 },
] as const;

// Timeline milestones for the year
export interface TimelineMilestone {
  date: string;
  month: string;
  title: string;
  description: string;
}

export const timelineMilestones: TimelineMilestone[] = [
  {
    date: 'May 6',
    month: 'May',
    title: 'First Events',
    description: 'Community events kick off in Berlin, Tokyo, and more',
  },
  {
    date: 'May 27',
    month: 'Jun',
    title: 'Prague Meetup',
    description: '400 attendees gather in Prague - largest early event',
  },
  {
    date: 'Jul 12',
    month: 'Jul',
    title: 'Hangzhou Record',
    description: '627 registered for Hangzhou meetup',
  },
  {
    date: 'Jul 20',
    month: 'Aug',
    title: 'Guangzhou Peak',
    description: '691 attendees - biggest single event!',
  },
  {
    date: 'Sep 20',
    month: 'Sep',
    title: 'Global Day',
    description: '11 events across 4 continents in one day',
  },
  {
    date: 'Oct 17',
    month: 'Oct',
    title: 'Singapore Hackathon',
    description: '500 developers compete in Singapore',
  },
  {
    date: 'Nov 17',
    month: 'Nov',
    title: 'Tel Aviv Surge',
    description: '400 attendees at Tel Aviv meetup',
  },
  {
    date: 'Dec 20',
    month: 'Dec',
    title: 'Year End',
    description: 'Jakarta hosts 373 for final major event',
  },
];
