// Curated emoji decoration set + sticker catalog for invitation covers.

export const EMOJI_SET = [
  '🎧', '🎀', '🐚', '🧋', '🫧', '🫐', '🧊', '🤍', '💛', '💐',
  '🎉', '🎂', '🎈', '✨', '💖', '🪔', '🕺', '💃', '🎶', '🌺',
  '🌟', '🎁', '🥳', '🪅', '🍰', '🕯️', '🎊', '🥂', '🍾', '🎸',
  '🎵', '🪩', '💫', '🌙', '🔥', '🦋', '🌸', '🌼', '🧁', '🍭',
  '🎠', '🎡', '🦚', '🪁', '🏮', '🌠', '💌', '🥰',
] as const;

export const MAX_EMOJI_DECORATIONS = 6;

export const STICKERS = [
  { id: 'balloon', label: 'Balloon', src: '/assets/stickers/balloon.svg' },
  { id: 'partyhat', label: 'Party hat', src: '/assets/stickers/partyhat.svg' },
  { id: 'heart', label: 'Heart', src: '/assets/stickers/heart.svg' },
  { id: 'cake', label: 'Cake', src: '/assets/stickers/cake.svg' },
  { id: 'sparkle', label: 'Sparkle', src: '/assets/stickers/sparkle.svg' },
  { id: 'note', label: 'Music note', src: '/assets/stickers/note.svg' },
] as const;

export type StickerId = (typeof STICKERS)[number]['id'];

export function getSticker(id: string | undefined | null) {
  if (!id) return null;
  return STICKERS.find((s) => s.id === id) ?? null;
}

// Quick activity suggestions the host can one-tap into the Space links composer.
export const ACTIVITY_SUGGESTIONS = [
  { emoji: '🎂', title: 'Order the cake' },
  { emoji: '📍', title: 'Book the venue' },
  { emoji: '🎶', title: 'Create a playlist' },
  { emoji: '🎨', title: 'Plan the decor' },
  { emoji: '🚗', title: 'Arrange transport' },
  { emoji: '📸', title: 'Hire a photographer' },
] as const;
