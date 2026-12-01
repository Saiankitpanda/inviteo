import type { InvitePreviewData } from '@/components/InviteCardRenderer';

export interface SocialPerson {
  id: string;
  name: string;
  avatar: string;
  position: 'upper-left' | 'upper-right' | 'lower-left' | 'lower-right' | 'in-chat-only';
  role: 'friend' | 'host';
}

export type SocialStep =
  | { atMs: number; type: 'message'; senderId: string; text: string; time: string }
  | { atMs: number; type: 'typing'; senderId: string }
  | { atMs: number; type: 'existing-invitation'; senderId: string; time: string }
  | { atMs: number; type: 'reaction'; target: 'existing-invitation'; emoji: string[] };

export const SOCIAL_GROUP_NAME = 'the weekend crew';
export const SOCIAL_HOST_ID = 'ishaan';
export const SOCIAL_TIMELINE_END_MS = 10800;

export const SOCIAL_PEOPLE: SocialPerson[] = [
  { id: 'kiara', name: 'Kiara', avatar: '/images/social/kiara.webp', position: 'upper-left', role: 'friend' },
  { id: 'veer', name: 'Veer', avatar: '/images/social/veer.webp', position: 'upper-right', role: 'friend' },
  { id: 'zoya', name: 'Zoya', avatar: '/images/social/zoya.webp', position: 'lower-left', role: 'friend' },
  { id: 'myra', name: 'Myra', avatar: '/images/social/myra.webp', position: 'lower-right', role: 'friend' },
  { id: 'ishaan', name: 'Ishaan', avatar: '/images/social/ishaan.webp', position: 'in-chat-only', role: 'host' },
];

export const SOCIAL_TIMELINE: SocialStep[] = [
  { atMs: 400, type: 'message', senderId: 'kiara', text: 'Saturday plans or are we rotting at home again?', time: '6:21 PM' },
  { atMs: 1400, type: 'message', senderId: 'veer', text: 'Not another boring weekend 😭', time: '6:22 PM' },
  { atMs: 2200, type: 'typing', senderId: 'ishaan' },
  { atMs: 3000, type: 'message', senderId: 'ishaan', text: "Say less. I've got us covered.", time: '6:24 PM' },
  { atMs: 3800, type: 'existing-invitation', senderId: 'ishaan', time: '6:25 PM' },
  { atMs: 5000, type: 'reaction', target: 'existing-invitation', emoji: ['❤️', '🔥'] },
  { atMs: 5800, type: 'message', senderId: 'zoya', text: 'Okay wait, this invite is actually so pretty.', time: '6:26 PM' },
  { atMs: 6800, type: 'message', senderId: 'myra', text: "I'm in. Already RSVP'd 💅", time: '6:27 PM' },
  { atMs: 7800, type: 'message', senderId: 'veer', text: 'Finally, a plan that left the group chat.', time: '6:28 PM' },
];

/** The existing rooftop invitation, unchanged in theme, cover and motion. */
export const SOCIAL_INVITE: InvitePreviewData = {
  title: 'Rooftop Supper',
  description: 'Saturday on the roof. Come as you are.',
  themeId: 'rooftop-sunset',
  startAt: '2026-12-05T19:30:00',
  locationName: 'Indiranagar',
  address: 'Rooftop, Indiranagar',
  hostName: 'Ishaan',
};

export function personById(id: string): SocialPerson {
  const person = SOCIAL_PEOPLE.find((item) => item.id === id);
  if (!person) throw new Error(`Unknown social person: ${id}`);
  return person;
}

export function outerPortraits(): SocialPerson[] {
  return SOCIAL_PEOPLE.filter((person) => person.position !== 'in-chat-only');
}

export function groupStack(): SocialPerson[] {
  return ['kiara', 'veer', 'zoya'].map(personById);
}

export function showTyping(elapsedMs: number): boolean {
  return elapsedMs >= 2200 && elapsedMs < 3000;
}

export function revealedSteps(elapsedMs: number): SocialStep[] {
  return SOCIAL_TIMELINE.filter((step) => step.atMs <= elapsedMs && step.type !== 'typing');
}

export function inviteReactions(elapsedMs: number): string[] {
  const step = SOCIAL_TIMELINE.find((item) => item.type === 'reaction' && item.atMs <= elapsedMs);
  return step && step.type === 'reaction' ? step.emoji : [];
}
