import { permanentRedirect } from 'next/navigation';

/**
 * The canonical terms of service live at /terms.
 * This legacy route redirects permanently so existing links and bookmarks
 * keep working without duplicating the page content.
 */
export default function LegalTermsRedirect() {
  permanentRedirect('/terms');
}
