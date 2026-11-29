import { describe, expect, it } from 'vitest';
import { authGate } from '../lib/authGate';

describe('authGate', () => {
  it('waits while the saved Google session is still loading', () => {
    expect(authGate(true, false, false)).toBe('wait');
    expect(authGate(false, false, true)).toBe('wait');
  });

  it('lets a signed-in account into the app', () => {
    expect(authGate(false, true, true)).toBe('allow');
  });

  it('sends a signed-out visitor to the signup screen', () => {
    expect(authGate(false, false, false)).toBe('login');
  });
});
