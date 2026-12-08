import { getFontById, INVITE_THEMES, PLAIN_INVITE, type BackgroundEffectId } from '@/lib/themes';

const HEX = /^#[0-9a-fA-F]{6}$/;

function themeById(themeId?: string | null) {
  const id = (themeId || '').trim();
  if (!id || id === 'gathering') return null;
  if (id === 'plain') return PLAIN_INVITE;
  return INVITE_THEMES.find((theme) => theme.id === id) || null;
}

/**
 * The colour, effect, and display font the create page shows for this invite.
 * A predefined theme uses its own palette. A custom accent is used only when
 * the host actually chose one. An unknown template never borrows another theme.
 */
export function invitePreviewLook(input: {
  themeId?: string | null;
  fontId?: string | null;
  effectId?: string | null;
  accentColor?: string | null;
  styleMode?: 'custom' | 'predefined' | '' | null;
}): {
  accentColor: string;
  badgeColor?: string;
  effect: BackgroundEffectId;
  titleFont: string;
} {
  const theme = themeById(input.themeId);
  const accent = (input.accentColor || '').trim();
  const accentHex = HEX.test(accent) ? accent : '';
  const custom = input.styleMode === 'custom';
  const predefined = input.styleMode === 'predefined' && Boolean(theme);
  const accentColor = custom && accentHex
    ? accentHex
    : predefined && theme
      ? theme.colors.primary
      : accentHex || theme?.colors.primary || '#c9d4f8';
  const effect = (
    predefined && theme
      ? theme.defaultEffect
      : custom
        ? input.effectId || 'none'
        : input.effectId || theme?.defaultEffect || 'none'
  ) as BackgroundEffectId;
  const fontId = predefined && theme
    ? theme.defaultFont
    : input.fontId || theme?.defaultFont || 'editorial';
  return {
    accentColor,
    badgeColor: theme?.colors.badgeBg,
    effect,
    titleFont: getFontById(fontId).displayFont,
  };
}
