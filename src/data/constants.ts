import { CampusZoneId, CategoryId, ListingStatus, ReportReason } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  border: string;
  sampleQuestion: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'electronics',
    label: 'Electronics & Tech',
    shortLabel: 'Electronics',
    color: 'text-indigo-700 dark:text-indigo-300',
    bg: 'bg-indigo-50 dark:bg-indigo-950/60',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    sampleQuestion: 'What wallpaper, sticker, engraving, or case detail is on this device?',
  },
  {
    id: 'keys',
    label: 'Keys & Lanyards',
    shortLabel: 'Keys',
    color: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    border: 'border-amber-200 dark:border-amber-800/70',
    sampleQuestion: 'How many keys are on the ring and what keychain or fob is attached?',
  },
  {
    id: 'id-cards',
    label: 'ID Cards & Wallets',
    shortLabel: 'IDs & Wallets',
    color: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/60',
    border: 'border-blue-200 dark:border-blue-800/70',
    sampleQuestion: 'What initials, cardholder color, or unique card (do not type card numbers) is inside?',
  },
  {
    id: 'bags',
    label: 'Bags & Backpacks',
    shortLabel: 'Bags',
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    sampleQuestion: 'What distinct pin, patch, or item inside the front pocket identifies this bag?',
  },
  {
    id: 'clothing',
    label: 'Clothing & Outerwear',
    shortLabel: 'Clothing',
    color: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    border: 'border-rose-200 dark:border-rose-800/70',
    sampleQuestion: 'What brand, size tag detail, or stain/stitch mark is on this item?',
  },
  {
    id: 'books',
    label: 'Books & Notebooks',
    shortLabel: 'Books',
    color: 'text-violet-700 dark:text-violet-300',
    bg: 'bg-violet-50 dark:bg-violet-950/60',
    border: 'border-violet-200 dark:border-violet-800/70',
    sampleQuestion: 'What course code, sticker, or handwriting appears on the inside cover?',
  },
  {
    id: 'accessories',
    label: 'Bottles & Accessories',
    shortLabel: 'Accessories',
    color: 'text-cyan-700 dark:text-cyan-300',
    bg: 'bg-cyan-50 dark:bg-cyan-950/60',
    border: 'border-cyan-200 dark:border-cyan-800/70',
    sampleQuestion: 'Describe any stickers, dents, engraving, or charm on this item.',
  },
  {
    id: 'other',
    label: 'Other Items',
    shortLabel: 'Other',
    color: 'text-slate-700 dark:text-slate-300',
    bg: 'bg-slate-100 dark:bg-slate-800/70',
    border: 'border-slate-200 dark:border-slate-700',
    sampleQuestion: 'Share one specific detail that only the owner would know.',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export interface CampusZoneMeta {
  id: CampusZoneId;
  label: string;
  shortLabel: string;
  mapGroup: string;
  area: string;
  nearestSafeDesk: string;
  deskHours: string;
  /** Approximate percentage coordinates on the interactive campus map (0-100) */
  mapX: number;
  mapY: number;
}

export const CAMPUS_ZONES: CampusZoneMeta[] = [
  {
    id: 'library',
    label: 'Main Library Zone',
    shortLabel: 'Library',
    mapGroup: 'Library',
    area: 'Central Academic Quad',
    nearestSafeDesk: 'Main Library Reception Desk (Ground Floor)',
    deskHours: 'Daily, 8:00 AM – 10:00 PM',
    mapX: 48,
    mapY: 42,
  },
  {
    id: 'student-union',
    label: 'Student Union Plaza',
    shortLabel: 'Student Union',
    mapGroup: 'Cafeteria & Union',
    area: 'Central Campus',
    nearestSafeDesk: 'Student Union Information Desk',
    deskHours: 'Mon–Sat, 7:30 AM – 9:00 PM',
    mapX: 52,
    mapY: 66,
  },
  {
    id: 'science-quad',
    label: 'Science & Engineering Blocks',
    shortLabel: 'Academic Blocks',
    mapGroup: 'Academic Blocks',
    area: 'East Campus',
    nearestSafeDesk: 'Campus Security Satellite Desk (East Courtyard)',
    deskHours: 'Daily, 7:00 AM – 11:00 PM',
    mapX: 77,
    mapY: 40,
  },
  {
    id: 'dining-commons',
    label: 'North Cafeteria & Dining',
    shortLabel: 'Cafeteria',
    mapGroup: 'Cafeteria',
    area: 'North Campus',
    nearestSafeDesk: 'North Dining Welcome Counter',
    deskHours: 'Daily, 7:00 AM – 8:30 PM',
    mapX: 46,
    mapY: 19,
  },
  {
    id: 'rec-center',
    label: 'Sports Complex & Rec Center',
    shortLabel: 'Sports Complex',
    mapGroup: 'Sports Complex',
    area: 'West Campus',
    nearestSafeDesk: 'Rec Center Front Check-In Desk',
    deskHours: 'Daily, 6:30 AM – 10:00 PM',
    mapX: 20,
    mapY: 36,
  },
  {
    id: 'arts-center',
    label: 'Performing Arts & Design Hall',
    shortLabel: 'Arts Block',
    mapGroup: 'Academic Blocks',
    area: 'South-East Campus',
    nearestSafeDesk: 'Arts Hall Box Office Lobby',
    deskHours: 'Mon–Fri, 9:00 AM – 7:00 PM',
    mapX: 78,
    mapY: 71,
  },
  {
    id: 'transit-hub',
    label: 'Bus Loop & Transit Hub',
    shortLabel: 'Transit Hub',
    mapGroup: 'Perimeter Gate',
    area: 'Campus Perimeter',
    nearestSafeDesk: 'Campus Safety Dispatch Office (24/7)',
    deskHours: 'Open 24/7',
    mapX: 22,
    mapY: 80,
  },
  {
    id: 'residence-south',
    label: 'South Hostels & Residence',
    shortLabel: 'Hostels',
    mapGroup: 'Hostels',
    area: 'Residential Zone',
    nearestSafeDesk: 'South Commons Community Desk',
    deskHours: 'Daily, 8:00 AM – 9:00 PM',
    mapX: 22,
    mapY: 61,
  },
];

export const CAMPUS_ZONE_MAP: Record<CampusZoneId, CampusZoneMeta> = CAMPUS_ZONES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CampusZoneId, CampusZoneMeta>
);

export const SAFE_HANDOFF_DESKS = [
  'Campus Security Main Desk (24/7 · North Gate)',
  'Main Library Reception Desk (Ground Floor)',
  'Student Union Information Desk',
  'Rec Center Front Check-In Desk',
  'South Commons Community Desk',
  'Arts Hall Box Office Lobby',
];

export const LISTING_STATUSES: ListingStatus[] = [
  'Open',
  'Claim Pending',
  'Returned',
  'Closed',
];

export const REPORT_REASONS: { id: ReportReason; label: string; description: string }[] = [
  {
    id: 'scam',
    label: 'Suspected scam or reward demand',
    description: 'Asking for upfront money, gift cards, or suspicious off-campus meetups.',
  },
  {
    id: 'private-info',
    label: 'Exposes private information',
    description: 'Publicly shows an email, phone number, student ID, card number, or dorm room.',
  },
  {
    id: 'inappropriate',
    label: 'Inappropriate or unsafe content',
    description: 'Harassment, prohibited items, or unsafe language.',
  },
  {
    id: 'duplicate',
    label: 'Duplicate listing',
    description: 'This exact item is already listed on CampusFind.',
  },
  {
    id: 'spam',
    label: 'Spam or unrelated post',
    description: 'Promotions, jokes, or content unrelated to campus lost & found.',
  },
];

export const EMERGENCY_CONTACTS = [
  {
    label: 'Campus Security Dispatch (24/7)',
    detail: 'North Gate · Placeholder Ext. 555-0100',
    note: 'Demo placeholder — replace with real campus number in production.',
  },
  {
    label: 'After-Hours Escort & Safety Desk',
    detail: 'Student Union South Entrance · Ext. 555-0142',
    note: 'Demo placeholder for evening safe handoff support.',
  },
  {
    label: 'Lost & Found Office Email',
    detail: 'lostfound-demo@example.edu',
    note: 'Demo placeholder — no live inbox connected.',
  },
];

export const DEMO_BANNER_TEXT =
  'Demo Mode — Stored locally in your browser via localStorage. No external server or real email delivery.';
