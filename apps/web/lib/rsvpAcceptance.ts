/** Going and Maybe are an acceptance. A decline stays off the guest's own events and calendar. */
export function isAcceptedRsvp(status: unknown): status is 'going' | 'maybe' {
  return status === 'going' || status === 'maybe';
}
