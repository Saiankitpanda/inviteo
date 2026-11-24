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
  status: rsvpStatusSchema,
  plusOnes: z.number().int().min(0).max(5).default(0),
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
