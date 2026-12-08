import type { Locale } from '@/lib/i18n';
import type {
  BackgroundEffectId,
  BackgroundEffectOption,
  FontOption,
  FontOptionId,
  InviteThemeConfig,
} from '@/lib/themes';

/** Hindi display names keyed by theme id. English names stay in `lib/themes.ts`. */
export const THEME_NAMES_HI: Record<string, string> = {
  birthday: 'स्लीपओवर',
  wedding: 'आइवरी और इंक वेडिंग',
  dinner: 'रूफ़टॉप डिनर',
  'house-party': 'नियॉन हाउस पार्टी',
  meetup: 'शुक्रवार का प्लान',
  festival: 'संगीत नाइट',
  graduation: 'बोर्ड गेम नाइट',
  trip: 'समुद्र किनारे की सैर',
  'midnight-disco': 'मिडनाइट डिस्को',
  'chai-evening': 'चाय और बातें',
  'rooftop-sunset': 'रूफ़टॉप सनसेट',
  'minimal-ink': 'मिनिमल इंक',
  'neon-arcade': 'साइबर आर्केड',
  'garden-brunch': 'गार्डन ब्रंच',
  'diwali-glow': 'दिवाली दीया ग्लो',
  'monsoon-jazz': 'मॉनसून जैज़',
  'retro-polaroid': 'रेट्रो पोलरॉइड',
  'velvet-gala': 'वेलवेट गाला',
  'beach-bonfire': 'बीच बोनफ़ायर',
  'studio-loft': 'स्टूडियो लॉन्च',
  'birthday-party': 'बर्थडे पार्टी',
  'welcome-home': 'वेलकम होम पार्टी',
  'christmas-party': 'क्रिसमस पार्टी',
  plain: 'आपका निमंत्रण',
};

export const THEME_CATEGORIES_HI: Record<InviteThemeConfig['category'], string> = {
  celebration: 'जश्न',
  minimal: 'मिनिमल',
  meal: 'खाना-पीना',
  nightlife: 'नाइटलाइफ़',
  cultural: 'सांस्कृतिक',
  outdoor: 'आउटडोर',
  'night-in': 'घर पर नाइट',
};

export const FONT_LABELS_HI: Record<FontOptionId, string> = {
  classic: 'हस्तलिखित',
  fancy: 'स्क्रिप्ट',
  playful: 'बबली',
  elegant: 'मार्कर',
  editorial: 'पोस्टर',
  modern: 'ब्लॉक',
  spray: 'स्प्रे',
  doodle: 'डूडल',
  'serif-luxe': 'स्टोरी',
  'mono-studio': 'मोनो',
  'clean-sans': 'राउंड',
};

export const EFFECT_TEXT_HI: Partial<Record<BackgroundEffectId, { label: string; description: string }>> = {
  none: { label: 'कोई नहीं', description: 'साफ़ बैकग्राउंड' },
  starfield: { label: 'सितारे', description: 'चमकते गोले' },
  orbs: { label: 'ग्लो', description: 'हल्की रोशनी' },
  gingham: { label: 'गिंगम', description: 'सफ़ेद चेक' },
  stripes: { label: 'धारियां', description: 'सफ़ेद पट्टियां' },
  confetti: { label: 'कॉन्फ़ेटी', description: 'गिरते रंगीन कागज़' },
  hearts: { label: 'दिल', description: 'उड़ते दिल' },
  balloons: { label: 'गुब्बारे', description: 'उड़ते गुब्बारे' },
  aurora: { label: 'ऑरोरा', description: 'रंगीन रोशनी' },
  grain: { label: 'ग्रेन', description: 'हल्की बनावट' },
  shimmer: { label: 'शिमर', description: 'झिलमिलाहट' },
};

export function themeName(theme: Pick<InviteThemeConfig, 'id' | 'name'>, locale: Locale): string {
  return locale === 'hi' ? THEME_NAMES_HI[theme.id] ?? theme.name : theme.name;
}

export function themeCategoryLabel(category: InviteThemeConfig['category'], locale: Locale): string {
  return locale === 'hi' ? THEME_CATEGORIES_HI[category] ?? category : category;
}

export function fontLabel(font: Pick<FontOption, 'id' | 'label'>, locale: Locale): string {
  return locale === 'hi' ? FONT_LABELS_HI[font.id] ?? font.label : font.label;
}

export function effectText(
  effect: Pick<BackgroundEffectOption, 'id' | 'label' | 'description'>,
  locale: Locale,
): { label: string; description: string } {
  if (locale === 'hi') {
    const hi = EFFECT_TEXT_HI[effect.id];
    if (hi) return hi;
  }
  return { label: effect.label, description: effect.description };
}
