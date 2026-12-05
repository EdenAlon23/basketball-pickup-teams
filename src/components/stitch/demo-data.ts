/** Local demo payloads when Neon/Clerk APIs are unavailable (E2E, unsigned, thin backends). */

export type DemoCourt = {
  id: string;
  name: string;
  mode: string;
  capacity: number;
  booked: number;
  active: boolean;
  players: { id: string; name: string; position: string; ovr: number }[];
};

export type DemoRental = {
  id: string;
  booker: string;
  group: string;
  courtName: string;
  courtId: string;
  startsAt: string;
  endsAt: string;
  status: 'active' | 'upcoming' | 'completed';
};

export type DemoPlayer = {
  id: string;
  name: string;
  position: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  /** Display overall (Stitch). Balance domain uses 1–10 via Math.round(ovr / 10). */
  ovr: number;
  wins: number;
  losses: number;
  rating: number;
};

export const DEMO_COURTS: DemoCourt[] = [
  {
    id: 'demo-court-1',
    name: 'Court 1 - Main',
    mode: 'Full 5v5',
    capacity: 10,
    booked: 6,
    active: true,
    players: [
      { id: 'p1', name: 'Marcus Vance', position: 'PG', ovr: 92 },
      { id: 'p2', name: 'Elena Rostova', position: 'SG', ovr: 90 },
      { id: 'p3', name: 'Jamal Ortiz', position: 'SF', ovr: 86 },
      { id: 'p4', name: 'Priya Nair', position: 'PF', ovr: 88 },
      { id: 'p5', name: 'Chris Bell', position: 'C', ovr: 84 },
      { id: 'p6', name: 'Jordan Hayes', position: 'SG', ovr: 81 },
    ],
  },
  {
    id: 'demo-court-2',
    name: 'Court 2 - East',
    mode: 'Full 5v5',
    capacity: 10,
    booked: 10,
    active: true,
    players: [
      { id: 'p7', name: 'Sam Okoye', position: 'PG', ovr: 87 },
      { id: 'p8', name: 'Riley Chen', position: 'SG', ovr: 85 },
      { id: 'p9', name: 'Ava Brooks', position: 'SF', ovr: 83 },
      { id: 'p10', name: 'Noah Park', position: 'PF', ovr: 82 },
      { id: 'p11', name: 'Mia Torres', position: 'C', ovr: 80 },
      { id: 'p12', name: 'Leo Grant', position: 'PG', ovr: 79 },
      { id: 'p13', name: 'Zoe Kim', position: 'SG', ovr: 78 },
      { id: 'p14', name: 'Ian Cruz', position: 'SF', ovr: 77 },
      { id: 'p15', name: 'Quinn Day', position: 'PF', ovr: 76 },
      { id: 'p16', name: 'Tess Hale', position: 'C', ovr: 75 },
    ],
  },
  {
    id: 'demo-court-3',
    name: 'Court 3 - West',
    mode: 'Half 3v3',
    capacity: 10,
    booked: 2,
    active: true,
    players: [
      { id: 'p17', name: 'Dev Patel', position: 'PG', ovr: 74 },
      { id: 'p18', name: 'Nina Sol', position: 'SG', ovr: 73 },
    ],
  },
  {
    id: 'demo-court-4',
    name: 'Court 4 - Studio',
    mode: 'Half 3v3',
    capacity: 10,
    booked: 4,
    active: true,
    players: [
      { id: 'p19', name: 'Omar Reed', position: 'SF', ovr: 72 },
      { id: 'p20', name: 'Lara Frost', position: 'PF', ovr: 71 },
      { id: 'p21', name: 'Ben Cole', position: 'C', ovr: 70 },
      { id: 'p22', name: 'Amy Wu', position: 'PG', ovr: 69 },
    ],
  },
];

function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const DEMO_RENTALS: DemoRental[] = [
  {
    id: 'demo-rental-1',
    booker: 'Marcus Vance',
    group: 'Eastside Run Club',
    courtName: 'Court 1 - Main',
    courtId: 'demo-court-1',
    startsAt: todayAt(17, 0),
    endsAt: todayAt(19, 0),
    status: 'active',
  },
  {
    id: 'demo-rental-2',
    booker: 'Elena Rostova',
    group: 'Night Owls 5v5',
    courtName: 'Court 2 - East',
    courtId: 'demo-court-2',
    startsAt: todayAt(19, 30),
    endsAt: todayAt(21, 0),
    status: 'upcoming',
  },
  {
    id: 'demo-rental-3',
    booker: 'Jamal Ortiz',
    group: 'Walk-in',
    courtName: 'Court 3 - West',
    courtId: 'demo-court-3',
    startsAt: todayAt(12, 0),
    endsAt: todayAt(13, 30),
    status: 'completed',
  },
  {
    id: 'demo-rental-4',
    booker: 'Priya Nair',
    group: 'Skill Lab',
    courtName: 'Court 4 - Studio',
    courtId: 'demo-court-4',
    startsAt: todayAt(20, 0),
    endsAt: todayAt(21, 30),
    status: 'upcoming',
  },
];

export const DEMO_PLAYERS: DemoPlayer[] = [
  { id: 'p1', name: 'Marcus Vance', position: 'PG', ovr: 92, wins: 18, losses: 4, rating: 9 },
  { id: 'p2', name: 'Elena Rostova', position: 'SG', ovr: 90, wins: 16, losses: 3, rating: 9 },
  { id: 'p3', name: 'Jamal Ortiz', position: 'SF', ovr: 86, wins: 12, losses: 6, rating: 8 },
  { id: 'p4', name: 'Priya Nair', position: 'PF', ovr: 88, wins: 14, losses: 5, rating: 8 },
  { id: 'p5', name: 'Chris Bell', position: 'C', ovr: 84, wins: 11, losses: 7, rating: 8 },
  { id: 'p6', name: 'Jordan Hayes', position: 'SG', ovr: 81, wins: 9, losses: 8, rating: 7 },
  { id: 'p7', name: 'Sam Okoye', position: 'PG', ovr: 87, wins: 13, losses: 4, rating: 8 },
  { id: 'p8', name: 'Riley Chen', position: 'SG', ovr: 85, wins: 10, losses: 5, rating: 8 },
];

export const DEMO_LEADERBOARD = [
  {
    rank: 1,
    profileId: 'p2',
    displayName: 'Elena Rostova',
    rating: 9,
    gamesPlayed: 19,
    points: 342,
    rebounds: 88,
    assists: 71,
    record: '16W - 3L',
    ppg: 18.0,
  },
  {
    rank: 2,
    profileId: 'p1',
    displayName: 'Marcus Vance',
    rating: 9,
    gamesPlayed: 22,
    points: 404,
    rebounds: 136,
    assists: 112,
    record: '18W - 4L',
    ppg: 18.4,
  },
  {
    rank: 3,
    profileId: 'p4',
    displayName: 'Priya Nair',
    rating: 8,
    gamesPlayed: 19,
    points: 285,
    rebounds: 152,
    assists: 48,
    record: '14W - 5L',
    ppg: 15.0,
  },
  {
    rank: 4,
    profileId: 'p7',
    displayName: 'Sam Okoye',
    rating: 8,
    gamesPlayed: 17,
    points: 255,
    rebounds: 41,
    assists: 98,
    record: '13W - 4L',
    ppg: 15.0,
  },
  {
    rank: 5,
    profileId: 'p3',
    displayName: 'Jamal Ortiz',
    rating: 8,
    gamesPlayed: 18,
    points: 252,
    rebounds: 72,
    assists: 54,
    record: '12W - 6L',
    ppg: 14.0,
  },
];

export const DEMO_PICKUP_ROSTER = DEMO_PLAYERS.slice(0, 8).concat([
  { id: 'p9', name: 'Ava Brooks', position: 'SF', ovr: 83, wins: 8, losses: 6, rating: 7 },
  { id: 'p10', name: 'Noah Park', position: 'PF', ovr: 82, wins: 7, losses: 7, rating: 7 },
]);

export const FACILITY_NAME = 'Eastside Hoops Lab';
export const PRODUCT_NAME = 'Pickup Teams';
export const HOURS = '08:00 - 23:00';
