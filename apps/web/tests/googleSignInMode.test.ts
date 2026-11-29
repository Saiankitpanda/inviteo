import { describe, expect, it } from 'vitest';
import { browserShouldUseGoogleIdentityPopup } from '../lib/googleSignInMode';

const SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15';
const FIREFOX =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:131.0) Gecko/20100101 Firefox/131.0';
const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1';
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1';
const INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0.0';

describe('browserShouldUseGoogleIdentityPopup', () => {
  it('uses the inviteo.me Google window on Safari, Firefox, and iPhone', () => {
    expect(browserShouldUseGoogleIdentityPopup(SAFARI)).toBe(true);
    expect(browserShouldUseGoogleIdentityPopup(FIREFOX)).toBe(true);
    expect(browserShouldUseGoogleIdentityPopup(IPHONE)).toBe(true);
    expect(browserShouldUseGoogleIdentityPopup(IPHONE_CHROME)).toBe(true);
  });

  it('keeps Chrome on the existing Firebase popup', () => {
    expect(browserShouldUseGoogleIdentityPopup(CHROME)).toBe(false);
  });

  it('does not open a popup inside in-app browsers', () => {
    expect(browserShouldUseGoogleIdentityPopup(INSTAGRAM)).toBe(false);
  });
});
