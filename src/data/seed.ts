import { v4 as uuid } from "uuid";

export type AgentInfo = {
  name: string;
  phone: string;
  email: string;
  brokerage: string;
};

export type Coordinates = {
  lat: number;
  lng: number;
};

export type Submission = {
  id: string;
  address: string;
  subdivision?: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  photoUrl: string;
  agent: AgentInfo;
  coords: Coordinates;
  status: "pending" | "approved";
  slot?: number;
  submittedAt: string;
};

export type TourWeek = {
  id: string;
  label: string;
  dateLabel: string;
  published: boolean;
  submissions: Submission[];
};

const baseListings: Submission[] = [
  {
    id: uuid(),
    address: "42015 N 101st Way, Scottsdale, AZ 85262",
    subdivision: "Saguaro Forest",
    price: 2450000,
    beds: 4,
    baths: 4.5,
    sqft: 6245,
    photoUrl: "/temp-images/house1.jpg",
    agent: { name: "Ana Lopez", phone: "480-555-0111", email: "ana@example.com", brokerage: "DM Realty" },
    coords: { lat: 33.866143, lng: -111.859978 },
    status: "approved",
    slot: 1,
    submittedAt: new Date().toISOString(),
  },
  {
    id: uuid(),
    address: "41862 N 101st Place, Scottsdale, AZ 85262",
    subdivision: "Saguaro Forest",
    price: 4250000,
    beds: 4,
    baths: 5,
    sqft: 5906,
    photoUrl: "/temp-images/house2.jpg",
    agent: { name: "Bo Chen", phone: "480-555-0133", email: "bo@example.com", brokerage: "Prime Homes" },
    coords: { lat: 33.865415, lng: -111.862539 },
    status: "approved",
    slot: 2,
    submittedAt: new Date().toISOString(),
  },
  {
    id: uuid(),
    address: "40523 N 102nd Place, Scottsdale, AZ 85262",
    subdivision: "Deer Run",
    price: 4499000,
    beds: 4,
    baths: 5,
    sqft: 6100,
    photoUrl: "/temp-images/house3.jpg",
    agent: { name: "Kim Patel", phone: "480-555-0177", email: "kim@example.com", brokerage: "North View Realty" },
    coords: { lat: 33.854, lng: -111.858 },
    status: "approved",
    slot: 3,
    submittedAt: new Date().toISOString(),
  },
];

const basePending: Submission[] = [
  {
    id: uuid(),
    address: "39089 N 102nd Way, Scottsdale, AZ 85262",
    subdivision: "Sonoran Ridge",
    price: 2100000,
    beds: 4,
    baths: 5,
    sqft: 3901,
    photoUrl: "/temp-images/house4.jpg",
    agent: { name: "S. Nguyen", phone: "480-555-0188", email: "sonia@example.com", brokerage: "Summit Realty" },
    coords: { lat: 33.845, lng: -111.859 },
    status: "pending",
    submittedAt: new Date().toISOString(),
  },
];

export const seedCurrentWeek: TourWeek = {
  id: uuid(),
  label: "This Week",
  dateLabel: "Monday, Oct 6, 2025 — 9:00 AM",
  published: false,
  submissions: [...baseListings, ...basePending],
};

export const seedPreviousWeeks: TourWeek[] = [
  {
    id: uuid(),
    label: "Last Week",
    dateLabel: "Monday, Sep 29, 2025 — 9:00 AM",
    published: true,
    submissions: baseListings.map((s, i) => ({
      ...s,
      id: uuid(),
      status: "approved",
      slot: i + 1,
      submittedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    })),
  },
];

export function nextWeekLabel(currentDateLabel: string) {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return `Monday, ${date.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric" })} — 9:00 AM`;
}

export function mockCoordsNearCenter(): Coordinates {
  // Desert Mountain Golf Club center coordinates
  const baseLat = 33.855;
  const baseLng = -111.86;
  return {
    lat: baseLat + (Math.random() - 0.5) * 0.025,
    lng: baseLng + (Math.random() - 0.5) * 0.015,
  };
}
