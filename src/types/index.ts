export type ListingType = 'lost' | 'found';

export type ListingStatus = 'Open' | 'Claim Pending' | 'Returned' | 'Closed';

export type CategoryId =
  | 'electronics'
  | 'keys'
  | 'id-cards'
  | 'bags'
  | 'clothing'
  | 'books'
  | 'accessories'
  | 'other';

export type CampusZoneId =
  | 'library'
  | 'student-union'
  | 'science-quad'
  | 'dining-commons'
  | 'rec-center'
  | 'arts-center'
  | 'transit-hub'
  | 'residence-south';

export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  id: string;
  name: string;
  /** Displayed publicly — privacy-safe (e.g. "Alex M.") */
  displayName: string;
  /** Private — never exposed in public listing views */
  email: string;
  /** Salted SHA-256 hash for local demo authentication (never plaintext) */
  passwordHash: string;
  role: UserRole;
  joinedAt: string;
  verifiedCampusMember: boolean;
  isDemo?: boolean;
}

export interface ListingImage {
  id: string;
  url: string;
  alt: string;
}

export interface Listing {
  id: string;
  type: ListingType;
  title: string;
  description: string;
  category: CategoryId;
  locationZone: CampusZoneId;
  /** Optional general hint like "Near main bike racks" — never exact room numbers */
  locationHint: string;
  eventDate: string; // YYYY-MM-DD
  createdAt: string; // ISO
  updatedAt: string; // ISO
  returnedAt?: string; // ISO timestamp used to compute average return time
  status: ListingStatus;
  images: ListingImage[];
  ownerId: string;
  ownerDisplayName: string;
  ownerRole: UserRole;
  ownerVerified: boolean;
  /** Private — strictly visible ONLY to the listing owner (and admin during moderation review) */
  privateDetails: string;
  /** Public question shown to claimants so they can prove ownership privately */
  verificationQuestion: string;
  /** Optional second verification prompt */
  secondaryQuestion?: string;
  /** Optional non-required reward / appreciation note (never upfront fees) */
  rewardNote?: string;
  views: number;
  flaggedCount: number;
  /** Soft-delete flag so moderators can restore removed posts */
  isRemoved?: boolean;
  removedAt?: string;
  removedReason?: string;
}

export type ClaimStatus = 'Pending' | 'Accepted' | 'Declined' | 'Withdrawn';

export interface SafeHandoffChecklist {
  meetupDesk: string;
  daytimeConfirmed: boolean;
  idReady: boolean;
  itemInspected: boolean;
  handoffComplete: boolean;
  scheduledNote: string;
  codeConfirmed?: boolean;
}

export interface Claim {
  id: string;
  listingId: string;
  claimantId: string;
  claimantDisplayName: string;
  claimantRole: UserRole;
  message: string;
  verificationAnswer: string;
  secondaryAnswer?: string;
  status: ClaimStatus;
  ownerNote?: string;
  /** Private 4-digit return verification code generated when claim is Accepted */
  returnCode?: string;
  createdAt: string;
  updatedAt: string;
  checklist: SafeHandoffChecklist;
}

export type ReportReason =
  | 'scam'
  | 'private-info'
  | 'inappropriate'
  | 'duplicate'
  | 'spam';

export type ReportStatus =
  | 'Open'
  | 'Dismissed'
  | 'Listing Closed'
  | 'Listing Removed'
  | 'Restored';

export interface Report {
  id: string;
  listingId: string;
  listingTitleSnapshot: string;
  listingTypeSnapshot: ListingType;
  reporterId: string;
  reporterDisplayName: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  moderatorNote?: string;
}

export type NotificationKind =
  | 'claim_received'
  | 'claim_accepted'
  | 'claim_declined'
  | 'potential_match'
  | 'item_returned'
  | 'moderation';

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface ListingFilters {
  query: string;
  type: 'all' | ListingType;
  category: 'all' | CategoryId;
  location: 'all' | CampusZoneId;
  status: 'all' | ListingStatus;
  dateRange: 'all' | '24h' | '7d' | '30d';
  sort: 'newest' | 'oldest' | 'title';
}

export interface AppDataSnapshot {
  version: number;
  users: User[];
  listings: Listing[];
  claims: Claim[];
  reports: Report[];
  notifications: AppNotification[];
  bookmarksByUser: Record<string, string[]>;
}
