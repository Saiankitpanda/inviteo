export type EventCategory = string;

export interface EventLocation {
  name: string;
  address?: string;
  isOnline?: boolean;
  onlineUrl?: string;
  hideUntilRsvp?: boolean;
}

export interface EventRsvpSettings {
  allowPlusOnes: boolean;
  maxPlusOnesPerGuest: number;
  capacity?: number | null;
  rsvpDeadline?: string | null;
  requireApproval?: boolean;
}

export interface EventStats {
  goingCount: number;
  maybeCount: number;
  declinedCount: number;
  totalHeadcount: number;
}

export interface Performer {
  name: string;
  role: string;
  emoji?: string;
}

export interface EventModel {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: string;
  templateId: string;
  coverPath: string;
  startAt: string;
  endAt?: string | null;
  timeZone: string;
  location: EventLocation;
  musicUrl?: string;
  costPerPerson?: number;
  paymentHandle?: string;
  performers?: Performer[];
  photos?: any[];
  visibility: 'public' | 'unlisted' | 'private' | 'restricted';
  status: 'draft' | 'published' | 'cancelled' | 'archived';
  rsvpSettings: EventRsvpSettings;
  invitationToken: string;
  stats: EventStats;
  createdAt: string;
  updatedAt: string;
}

export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
}

export interface Poll {
  id: string;
  eventId: string;
  question: string;
  options: PollOption[];
  createdAt: string;
}

export interface Announcement {
  id: string;
  eventId: string;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
}

export interface SharedLink {
  id: string;
  eventId: string;
  title: string;
  url: string;
  category: 'playlist' | 'activity' | 'photos' | 'registry' | 'location' | 'other';
  createdAt: string;
}

export interface UserProfile {
  [key: string]: any;
  id?: string;
  uid?: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  phoneNumber?: string | null;
  locale?: string;
  appearance?: string;
  accentTheme?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReminderJob {
  id: string;
  eventId: string;
  subject: string;
  message: string;
  channel: 'email' | 'push' | 'sms' | 'in_app';
  audience: 'all' | 'going' | 'maybe' | 'pending' | 'unresponded';
  scheduledAt?: string;
  scheduledFor?: string;
  status: 'queued' | 'delivered' | 'failed';
  deliveryCount?: number;
  createdAt: string;
  updatedAt?: string;
}
