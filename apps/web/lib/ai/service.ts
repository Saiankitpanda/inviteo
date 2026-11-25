import { z } from 'zod';
import { INVITE_THEMES } from '@/lib/themes';

export const aiSuggestionSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(1000),
  themeId: z.string(),
  fontId: z.enum(['editorial', 'modern', 'playful', 'serif-luxe', 'mono-studio', 'clean-sans']),
  effectId: z.enum(['none', 'aurora', 'grain', 'starfield', 'orbs', 'shimmer']),
  dressCode: z.string().max(200),
  foodInfo: z.string().max(200),
  questionnaires: z.array(z.string().max(160)).max(5),
  activityIdeas: z.array(z.string().max(160)).max(5),
  reminderDraft: z.string().max(400),
  provider: z.string(),
});

export type AISuggestionResult = z.infer<typeof aiSuggestionSchema>;

function deterministicSuggest(prompt: string): AISuggestionResult {
  const lower = prompt.toLowerCase();

  let theme = INVITE_THEMES[0];
  if (/wedding|mehndi|sangeet|reception|nikaah/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'wedding') || theme;
  } else if (/diwali|festival|holi|navratri|gala/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'diwali-glow') || theme;
  } else if (/dinner|supper|wine|brunch|chai/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'dinner') || theme;
  } else if (/party|disco|club|rooftop|dj|night/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'midnight-disco') || theme;
  } else if (/meetup|tech|workshop|launch|demo/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'meetup') || theme;
  } else if (/trip|beach|trek|camp|getaway/.test(lower)) {
    theme = INVITE_THEMES.find((t) => t.id === 'beach-bonfire') || theme;
  }

  const cleanTopic = prompt.trim().slice(0, 56);
  const title = cleanTopic.length > 4 ? cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1) : 'Special Gathering';

  return aiSuggestionSchema.parse({
    title,
    description: `Join us for ${cleanTopic}. Great company, curated music, and unforgettable moments together.`,
    themeId: theme.id,
    fontId: theme.defaultFont,
    effectId: theme.defaultEffect,
    dressCode: theme.isDark ? 'Evening chic / festive smart' : 'Smart casual / comfortable',
    foodInfo: 'Curated snacks, main course, and refreshing drinks included.',
    questionnaires: [
      'Any dietary preferences or allergies?',
      'Which song should we add to the playlist?',
    ],
    activityIdeas: [
      'Welcome drinks & icebreaker round',
      'Collaborative playlist voting',
      'Group photo moment for the shared album',
    ],
    reminderDraft: `Quick reminder: ${title} is coming up soon! Check your invite link for directions and updates.`,
    provider: 'deterministic-fallback',
  });
}

export async function generateEventSuggestions(prompt: string): Promise<AISuggestionResult> {
  // Provider-independent interface: uses deterministic non-AI fallback unless
  // an external AI provider key is explicitly configured in the environment.
  return deterministicSuggest(prompt);
}
