import { describe, it, expect } from 'vitest';
import {
  normalizePath,
  activeDockItem,
  dockVisibleOn,
} from '../lib/dockNav';

describe('dockNav — normalizePath', () => {
  it('treats root and empty path as home', () => {
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/')).toBe('/');
  });

  it('strips trailing slashes but keeps the root slash', () => {
    expect(normalizePath('/app/')).toBe('/app');
    expect(normalizePath('/app/templates/')).toBe('/app/templates');
  });

  it('ignores query strings and hashes', () => {
    expect(normalizePath('/app?x=1')).toBe('/app');
    expect(normalizePath('/#sample-rsvp')).toBe('/');
    expect(normalizePath('/app/templates?category=meal')).toBe('/app/templates');
  });
});

describe('dockNav — activeDockItem', () => {
  it('highlights Home on the homepage (including hash/query)', () => {
    expect(activeDockItem('/', false)).toBe('home');
    expect(activeDockItem('/#sample-rsvp', false)).toBe('home');
    expect(activeDockItem('/', true)).toBe('home');
  });

  it('highlights Events on /app and event detail pages', () => {
    expect(activeDockItem('/app', true)).toBe('events');
    expect(activeDockItem('/app/events/abc123', true)).toBe('events');
  });

  it('highlights Create on the builder, never Events', () => {
    expect(activeDockItem('/app/events/new', true)).toBe('create');
    expect(activeDockItem('/app/events/new?template=birthday', true)).toBe('create');
  });

  it('highlights Themes and Calendar on their routes', () => {
    expect(activeDockItem('/app/templates', true)).toBe('themes');
    expect(activeDockItem('/app/calendar', true)).toBe('calendar');
  });

  it('highlights the account slot on /login and /app/settings, signed in or not', () => {
    expect(activeDockItem('/login', false)).toBe('account');
    expect(activeDockItem('/login?next=%2Fapp', true)).toBe('account');
    expect(activeDockItem('/app/settings', true)).toBe('account');
  });

  it('falls back to Events for other workspace routes', () => {
    expect(activeDockItem('/app/cards', true)).toBe('events');
  });

  it('returns null on pages where the dock does not render', () => {
    expect(activeDockItem('/sample', false)).toBeNull();
    expect(activeDockItem('/i/token', false)).toBeNull();
    expect(activeDockItem('/help', false)).toBeNull();
  });
});

describe('dockNav — dockVisibleOn', () => {
  it('shows the dock on home, workspace and login', () => {
    expect(dockVisibleOn('/')).toBe(true);
    expect(dockVisibleOn('/app')).toBe(true);
    expect(dockVisibleOn('/app/events/new')).toBe(true);
    expect(dockVisibleOn('/login')).toBe(true);
    expect(dockVisibleOn('/login?next=%2Fapp')).toBe(true);
  });

  it('hides the dock on public guest, legal and showcase pages', () => {
    expect(dockVisibleOn('/i/abc')).toBe(false);
    expect(dockVisibleOn('/sample')).toBe(false);
    expect(dockVisibleOn('/legal/privacy')).toBe(false);
    expect(dockVisibleOn('/help')).toBe(false);
  });
});
