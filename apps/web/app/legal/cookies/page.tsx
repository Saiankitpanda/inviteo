import { permanentRedirect } from 'next/navigation';

/**
 * The canonical cookie policy lives at /cookie-policy.
 * This legacy route redirects permanently so existing links and bookmarks
 * keep working without duplicating the page content.
 */
export default function LegalCookiesRedirect() {
  permanentRedirect('/cookie-policy');
}
