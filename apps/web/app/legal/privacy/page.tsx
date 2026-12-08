import { permanentRedirect } from 'next/navigation';

/**
 * The canonical privacy policy lives at /privacy-policy.
 * This legacy route redirects permanently so existing links and bookmarks
 * keep working without duplicating the page content.
 */
export default function LegalPrivacyRedirect() {
  permanentRedirect('/privacy-policy');
}
