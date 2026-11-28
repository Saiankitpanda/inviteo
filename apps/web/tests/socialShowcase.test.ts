import { describe, expect, it } from 'vitest';
import {
  SOCIAL_TIMELINE_END_MS,
  inviteReactions,
  revealedSteps,
  showTyping,
} from '../lib/socialShowcase';

describe('modern social timeline', () => {
  it('starts empty and reveals Kiara first', () => {
    expect(revealedSteps(0)).toHaveLength(0);
    expect(revealedSteps(400)[0]).toMatchObject({ senderId: 'kiara' });
  });

  it('shows typing only before the host message', () => {
    expect(showTyping(2200)).toBe(true);
    expect(showTyping(3000)).toBe(false);
  });

  it('finishes once with the invitation, reactions and final reply', () => {
    const done = revealedSteps(SOCIAL_TIMELINE_END_MS);
    expect(done.some((step) => step.type === 'existing-invitation')).toBe(true);
    expect(inviteReactions(SOCIAL_TIMELINE_END_MS)).toEqual(['❤️', '🔥']);
    expect(done.at(-1)).toMatchObject({ senderId: 'veer', text: 'Finally, a plan that left the group chat.' });
    expect(done.filter((step) => step.type === 'message' && step.senderId === 'veer')).toHaveLength(2);
  });
});
