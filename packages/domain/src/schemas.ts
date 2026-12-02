import { z } from 'zod';

export const localeSchema = z.enum(['en', 'hi']);
export type Locale = z.infer<typeof localeSchema>;

export const appearanceSchema = z.enum(['system', 'light', 'dark']);
export type Appearance = z.infer<typeof appearanceSchema>;

export const accentThemeSchema = z.enum(['amethyst', 'emerald', 'sapphire', 'ruby']);
export type AccentTheme = z.infer<typeof accentThemeSchema>;

export const eventStatusSchema = z.enum(['draft', 'published', 'cancelled']);
export type EventStatus = z.infer<typeof eventStatusSchema>;

export const rsvpStatusSchema = z.enum(['going', 'maybe', 'declined', 'pending']);
export type RsvpStatus = z.infer<typeof rsvpStatusSchema>;

export const visibilitySchema = z.enum(['unlisted', 'restricted']);
export type Visibility = z.infer<typeof visibilitySchema>;

export const templateIdSchema = z.enum([
  'birthday',
  'wedding',
  'dinner',
  'house-party',
  'meetup',
  'festival',
  'graduation',
  'trip',
]);
export type TemplateId = z.infer<typeof templateIdSchema>;

export const eventDraftSchema = z.object({
  id: z.string().min(1),
  ownerUid: z.string().min(1),
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().max(2000).default(''),
  status: eventStatusSchema.default('draft'),
  templateId: templateIdSchema,
  coverPath: z.string().min(1),
  startAt: z.string().min(1, 'Start date/time is required'),
  endAt: z.string().min(1, 'End date/time is required'),
  timeZone: z.string().min(1),
  venueName: z.string().max(200).default(''),
  venueAddress: z.string().max(500).default(''),
  visibility: visibilitySchema.default('unlisted'),
  hideAddressUntilRsvp: z.boolean().default(false),
  allowPlusOnes: z.boolean().default(true),
  maxPlusOnes: z.number().int().min(0).max(5).default(2),
  createdAt: z.string(),
  updatedAt: z.string(),
  version: z.number().int().min(1).default(1),
  publishedToken: z.string().optional(),
});
export type EventDraft = z.infer<typeof eventDraftSchema>;

export const createEventDraftInputSchema = eventDraftSchema
  .omit({ id: true, createdAt: true, updatedAt: true, version: true, status: true, ownerUid: true })
  .extend({
    status: z.literal('draft').optional(),
  })
  .refine((v) => new Date(v.endAt).getTime() > new Date(v.startAt).getTime(), {
    message: 'End time must be after start time',
    path: ['endAt'],
  });
export type CreateEventDraftInput = z.infer<typeof createEventDraftInputSchema>;

export const guestRecordSchema = z.object({
  id: z.string().min(1),
  eventId: z.string().min(1),
  displayName: z.string().trim().min(1).max(120),
  email: z.string().email().optional().or(z.literal('')),
  phoneNumber: z.string().optional().or(z.literal('')),
  status: rsvpStatusSchema,
  plusOnes: z.number().int().min(0).max(5).default(0),
  plusOneNames: z.array(z.string()).optional().default([]),
  notes: z.string().optional(),
  dietaryPreferences: z.string().optional(),
  avatarEmoji: z.string().optional(),
  upiId: z.string().optional(),
  paid: z.boolean().optional(),
  respondedAt: z.string().optional(),
  updatedAt: z.string(),
});
export type GuestRecord = z.infer<typeof guestRecordSchema>;

export const rsvpSubmissionSchema = z.object({
  token: z.string().min(1),
  displayName: z.string().trim().min(1).max(120),
  status: z.enum(['going', 'maybe', 'declined']),
  plusOnes: z.number().int().min(0).max(5).default(0),
  idempotencyKey: z.string().min(1),
});
export type RsvpSubmission = z.infer<typeof rsvpSubmissionSchema>;

export const userPreferencesSchema = z.object({
  locale: localeSchema.default('en'),
  appearance: appearanceSchema.default('system'),
  accentTheme: accentThemeSchema.default('amethyst'),
});
export type UserPreferences = z.infer<typeof userPreferencesSchema>;

export const inviteProjectionSchema = z.object({
  token: z.string(),
  eventId: z.string(),
  title: z.string(),
  description: z.string(),
  templateId: templateIdSchema,
  coverPath: z.string(),
  startAt: z.string(),
  endAt: z.string(),
  timeZone: z.string(),
  venueName: z.string().optional(),
  venueAddress: z.string().optional(),
  visibility: visibilitySchema,
  allowPlusOnes: z.boolean(),
  maxPlusOnes: z.number().int().min(0).max(5),
  hostName: z.string(),
  status: eventStatusSchema,
});
export type InviteProjection = z.infer<typeof inviteProjectionSchema>;

export const createPollSchema = z.object({
  question: z.string().min(1, 'Question is required').max(240),
  options: z.array(z.string().min(1, 'Option cannot be empty').max(100)).min(2, 'At least 2 options required').max(10),
  allowMultiple: z.boolean().default(false),
});
export type CreatePollInput = z.infer<typeof createPollSchema>;

export const scheduleReminderSchema = z.object({
  scheduledAt: z.string().min(1),
  audience: z.enum(['all', 'going', 'maybe', 'pending', 'unresponded']).default('all'),
  subject: z.string().min(1, 'Subject is required').max(120),
  message: z.string().min(1, 'Message is required').max(1000),
  channel: z.enum(['email', 'push', 'sms', 'in_app']).default('email'),
});
export type ScheduleReminderInput = z.infer<typeof scheduleReminderSchema>;

export const createEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().max(2000).default(''),
  category: z.string().default('birthday'),
  templateId: z.string().default('birthday'),
  coverPath: z.string().default('/assets/covers/birthday.svg'),
  startAt: z.string().min(1),
  endAt: z.string().nullable().optional(),
  timeZone: z.string().default('UTC'),
  location: z.object({
    name: z.string().min(1, 'Location name is required'),
    address: z.string().optional(),
    isOnline: z.boolean().default(false),
    onlineUrl: z.string().optional(),
    hideUntilRsvp: z.boolean().default(false),
  }),
  visibility: z.enum(['public', 'unlisted', 'private', 'restricted']).default('unlisted'),
  rsvpSettings: z.object({
    allowPlusOnes: z.boolean().default(true),
    maxPlusOnesPerGuest: z.number().int().min(0).max(10).default(1),
    capacity: z.number().int().positive().nullable().optional(),
    rsvpDeadline: z.string().nullable().optional(),
    requireApproval: z.boolean().default(false),
  }).default({
    allowPlusOnes: true,
    maxPlusOnesPerGuest: 1,
    requireApproval: false,
  }),
});

export const submitRSVPSchema = z.object({
  guestName: z.string().trim().min(1, 'Name is required').max(80),
  email: z.string().email().optional().or(z.literal('')),
  phoneNumber: z.string().optional().or(z.literal('')),
  status: z.enum(['going', 'maybe', 'declined']),
  plusOnes: z.number().int().min(0).max(10).default(0),
  plusOneNames: z.array(z.string()).optional().default([]),
  notes: z.string().max(500).optional(),
  dietaryPreferences: z.string().max(200).optional(),
});

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  content: z.string().trim().min(1, 'Content is required').max(2000),
  isPinned: z.boolean().default(false),
});
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export const createSharedLinkSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(80),
  url: z.string().url('Must be a valid URL'),
  category: z.enum(['playlist', 'photos', 'registry', 'location', 'other']).default('other'),
});
export type CreateSharedLinkInput = z.infer<typeof createSharedLinkSchema>;

export const votePollSchema = z.object({
  optionIds: z.array(z.string().min(1)).min(1, 'Choose at least one option'),
});
export type VotePollInput = z.infer<typeof votePollSchema>;

/**
 * Partial update: nothing here may carry a default. Zod 4 keeps applying
 * `.default()` inside `.partial()`, which silently reset timeZone, category,
 * template, cover, visibility and rsvpSettings on every edit.
 */
export const updateEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120).optional(),
  description: z.string().max(2000).optional(),
  category: z.string().optional(),
  templateId: z.string().optional(),
  coverPath: z.string().optional(),
  startAt: z.string().min(1).optional(),
  endAt: z.string().nullable().optional(),
  timeZone: z.string().min(1).optional(),
  location: z
    .object({
      name: z.string().min(1, 'Location name is required'),
      address: z.string().optional(),
      isOnline: z.boolean().optional(),
      onlineUrl: z.string().optional(),
      hideUntilRsvp: z.boolean().optional(),
    })
    .optional(),
  visibility: z.enum(['public', 'unlisted', 'private', 'restricted']).optional(),
  rsvpSettings: z
    .object({
      allowPlusOnes: z.boolean().optional(),
      maxPlusOnesPerGuest: z.number().int().min(0).max(10).optional(),
      capacity: z.number().int().positive().nullable().optional(),
      rsvpDeadline: z.string().nullable().optional(),
      requireApproval: z.boolean().optional(),
    })
    .optional(),
  status: z.enum(['draft', 'published', 'archived', 'cancelled']).optional(),
});
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
