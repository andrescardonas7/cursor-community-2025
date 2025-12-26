export interface ApiStats {
  totalEvents: number;
  totalRegistered: number;
  uniqueCountries: number;
  uniqueCities: number;
  totalHours: number;
  inPersonEvents: number;
  virtualEvents: number;
}

export interface TimelineEvent {
  id: string;
  dateIso: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "May 6"
  eventType: string;
  title: string;
  description: string;
  dayOfYear: number; // 1..365
  registered: number;
  hours: number;
  city: string;
  country: string;
  platform: string;
}

export interface DayBucket {
  dayOfYear: number; // 1..365
  events: number;
  registered: number;
}

export interface CommunityApiResponse {
  stats: ApiStats;
  timelineEvents: TimelineEvent[];
  dayBuckets: DayBucket[];
}

