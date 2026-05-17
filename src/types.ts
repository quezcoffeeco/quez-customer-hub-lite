export type Location = {
  name: string;
  address: string;
  coords: [number, number];
  mapsUrl: string;
};

export type ScheduleEntry = {
  locationId: string;
  start: string;
  end: string;
  hours: string;
  note: string | null;
};

export type Schedule = {
  version: number;
  updatedAt: string;
  locations: Record<string, Location>;
  schedule: ScheduleEntry[];
};

export type Stop = {
  entry: ScheduleEntry;
  location: Location;
};

export type OfferState = 'fresh' | 'revealed' | 'expired';
