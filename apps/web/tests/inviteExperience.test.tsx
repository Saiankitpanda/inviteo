import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { getFlipDelta, flipInvertTransform } from '../lib/flip';
import { InvitationSkeleton } from '../components/invite/InvitationSkeleton';
import { InviteRsvpBar } from '../components/invite/InviteRsvpBar';

describe('FLIP expansion math', () => {
  it('computes translation and scale between hero and expanded rects', () => {
    // Card moves from centered hero (left 80, width 340) to expanded (left 20, width 460)
    const delta = getFlipDelta({ left: 80, top: 200, width: 340 }, { left: 20, top: 24, width: 460 });
    expect(delta.dx).toBeCloseTo(60);
    expect(delta.dy).toBeCloseTo(176);
    expect(delta.scale).toBeCloseTo(340 / 460);
    expect(delta.isStatic).toBe(false);
  });

  it('detects a static (no-op) transition', () => {
    const delta = getFlipDelta({ left: 10, top: 20, width: 300 }, { left: 10.2, top: 20.4, width: 301 });
    expect(delta.isStatic).toBe(true);
  });

  it('safely handles a zero-width target rect', () => {
    const delta = getFlipDelta({ left: 0, top: 0, width: 100 }, { left: 0, top: 0, width: 0 });
    expect(delta.scale).toBe(1);
  });

  it('produces an invert transform string', () => {
    expect(flipInvertTransform({ dx: 60, dy: 176, scale: 0.74, isStatic: false })).toBe(
      'translate(60px, 176px) scale(0.74)'
    );
  });
});

describe('InvitationSkeleton', () => {
  it('renders an invitation-shaped loading state with a cover block', () => {
    const html = renderToStaticMarkup(<InvitationSkeleton />);
    expect(html).toContain('Loading your invitation');
    expect(html).toContain('Loading your personal invitation');
  });
});

describe('InviteRsvpBar', () => {
  it('renders the three RSVP states with none selected by default', () => {
    const html = renderToStaticMarkup(
      <InviteRsvpBar value={null} confirmed={null} submitting={false} onSelect={() => {}} onOpenPanel={() => {}} />
    );
    expect(html).toContain('Going');
    expect(html).toContain('Maybe');
    expect(html).toContain('Not Going');
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).toContain('RSVP');
  });

  it('shows a Confirm label once a choice is selected', () => {
    const html = renderToStaticMarkup(
      <InviteRsvpBar value="going" confirmed={null} submitting={false} onSelect={() => {}} onOpenPanel={() => {}} />
    );
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Confirm');
  });

  it('shows the persisted status with a Change action once confirmed', () => {
    const html = renderToStaticMarkup(
      <InviteRsvpBar
        value="maybe"
        confirmed={{ status: 'maybe', displayName: 'Maya' }}
        submitting={false}
        onSelect={() => {}}
        onOpenPanel={() => {}}
      />
    );
    expect(html).toContain('Maybe · Maya');
    expect(html).toContain('Change');
  });

  it('disables controls while submitting', () => {
    const html = renderToStaticMarkup(
      <InviteRsvpBar value="going" confirmed={null} submitting onSelect={() => {}} onOpenPanel={() => {}} />
    );
    expect(html).toContain('Saving…');
    expect(html).toContain('disabled=""');
  });
});
