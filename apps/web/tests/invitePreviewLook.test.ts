import { describe, expect, it } from 'vitest';
import { invitePreviewLook } from '../lib/invitePreviewLook';
import { getFontById, getThemeById } from '../lib/themes';

describe('invitePreviewLook', () => {
  it('uses the predefined theme colour, effect, and font', () => {
    const theme = getThemeById('garden-brunch');
    const look = invitePreviewLook({
      themeId: 'garden-brunch',
      styleMode: 'predefined',
      fontId: 'editorial',
      effectId: 'none',
      accentColor: '',
    });
    expect(look.accentColor).toBe(theme.colors.primary);
    expect(look.effect).toBe(theme.defaultEffect);
    expect(look.titleFont).toBe(getFontById(theme.defaultFont).displayFont);
    expect(look.badgeColor).toBe(theme.colors.badgeBg);
  });

  it('keeps a custom accent and effect instead of borrowing a theme', () => {
    const look = invitePreviewLook({
      themeId: 'plain',
      styleMode: 'custom',
      fontId: 'editorial',
      effectId: 'hearts',
      accentColor: '#2f74e6',
    });
    expect(look.accentColor).toBe('#2f74e6');
    expect(look.effect).toBe('hearts');
    expect(look.titleFont).toBe(getFontById('editorial').displayFont);
  });

  it('uses the saved theme config when the create page did not send a style mode', () => {
    const theme = getThemeById('house-party');
    const look = invitePreviewLook({
      themeId: 'house-party',
      fontId: theme.defaultFont,
      effectId: theme.defaultEffect,
      accentColor: '',
    });
    expect(look.accentColor).toBe(theme.colors.primary);
    expect(look.effect).toBe('starfield');
    expect(look.accentColor).not.toBe('#6d28d9');
  });

  it('does not paint an unknown template as the first theme', () => {
    const look = invitePreviewLook({ themeId: 'gathering', accentColor: '' });
    expect(look.accentColor).toBe('#c9d4f8');
    expect(look.effect).toBe('none');
    expect(look.badgeColor).toBeUndefined();
  });
});
