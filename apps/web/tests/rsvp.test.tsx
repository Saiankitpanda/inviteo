import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DirectionalRsvp } from '../components/rsvp/DirectionalRsvp';

describe('DirectionalRsvp Controller V3', () => {
  it('renders initial null state with CHOOSE readout and disabled Confirm RSVP', () => {
    const html = renderToStaticMarkup(
      <DirectionalRsvp value={null} onChange={() => {}} onConfirm={() => {}} />
    );
    expect(html).toContain('CHOOSE');
    expect(html).toContain('Going');
    expect(html).toContain('Not Going');
    expect(html).toContain('Maybe');
    expect(html).toContain('Confirm RSVP');
    expect(html).toContain('disabled=""');
  });

  it('illuminates selected direction and enables confirmation for going, declined, and maybe', () => {
    const goingHtml = renderToStaticMarkup(
      <DirectionalRsvp value="going" onChange={() => {}} onConfirm={() => {}} />
    );
    expect(goingHtml).toContain('GOING');
    expect(goingHtml).toContain('aria-pressed="true"');

    const declinedHtml = renderToStaticMarkup(
      <DirectionalRsvp value="declined" onChange={() => {}} onConfirm={() => {}} />
    );
    expect(declinedHtml).toContain('NOT GOING');

    const maybeHtml = renderToStaticMarkup(
      <DirectionalRsvp value="maybe" onChange={() => {}} onConfirm={() => {}} />
    );
    expect(maybeHtml).toContain('MAYBE');
  });

  it('supports editing state, loading state, and error retry feedback', () => {
    const html = renderToStaticMarkup(
      <DirectionalRsvp
        value="going"
        isEditing={true}
        loading={false}
        error="Network timeout"
        onChange={() => {}}
        onConfirm={() => {}}
      />
    );
    expect(html).toContain('Update RSVP');
    expect(html).toContain('role="alert"');
    expect(html).toContain('Network timeout');
  });
});
