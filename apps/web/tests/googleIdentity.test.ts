import { describe, expect, it } from 'vitest';
import { googleIdentityFromTokenInfo } from '../lib/googleIdentity';

const CLIENT = 'inviteo-client.apps.googleusercontent.com';

describe('googleIdentityFromTokenInfo', () => {
  it('accepts a verified Google account for this client', () => {
    expect(
      googleIdentityFromTokenInfo(
        {
          aud: CLIENT,
          email: 'Host@gmail.com',
          email_verified: 'true',
          name: 'Host',
          picture: 'https://example.com/a.png',
          sub: '123',
        },
        CLIENT,
      ),
    ).toEqual({
      email: 'host@gmail.com',
      name: 'Host',
      picture: 'https://example.com/a.png',
      subject: '123',
    });
  });

  it('rejects a token issued for a different app', () => {
    expect(
      googleIdentityFromTokenInfo(
        { aud: 'other-client', email: 'host@gmail.com', email_verified: true },
        CLIENT,
      ),
    ).toBeNull();
  });

  it('rejects an unverified email', () => {
    expect(
      googleIdentityFromTokenInfo(
        { azp: CLIENT, email: 'host@gmail.com', email_verified: 'false' },
        CLIENT,
      ),
    ).toBeNull();
  });
});
