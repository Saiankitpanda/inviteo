import type { GuestRecord, RsvpStatus } from './schemas';

export function computeRsvpCounts(guests: GuestRecord[]) {
  const counts: Record<RsvpStatus, number> = { going: 0, maybe: 0, declined: 0, pending: 0 };
  let headcount = 0;
  for (const g of guests) {
    counts[g.status] += 1;
    if (g.status === 'going') headcount += 1 + g.plusOnes;
  }
  return { ...counts, headcount, total: guests.length };
}

export function canRevealAddress(params: {
  hideAddressUntilRsvp: boolean;
  viewerStatus?: RsvpStatus;
  isHost: boolean;
}): boolean {
  if (params.isHost) return true;
  if (!params.hideAddressUntilRsvp) return true;
  return params.viewerStatus === 'going' || params.viewerStatus === 'maybe';
}

export function isValidTokenFormat(token: string): boolean {
  return /^[A-Za-z0-9_-]{20,128}$/.test(token);
}
