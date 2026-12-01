/**
 * Pure navigation-state logic for the floating glass dock.
 * Extracted so the active (neon) item can be unit-tested independently of
 * React, the router, and hydration timing.
 */

export type DockItemId = 'home' | 'events' | 'themes' | 'create' | 'calendar' | 'account';

/** Normalise a pathname so `/`, trailing slashes and query strings never break
 *  the active (neon) highlight after refresh or client navigation. */
export function normalizePath(pathname: string): string {
  let path = (pathname || '').split('?')[0].split('#')[0];
  while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

/**
 * Which dock item is active for a given pathname.
 * The last slot is the Profile item when signed in and the Sign-in action
 * when signed out; both are active on /login and /app/settings.
 */
export function activeDockItem(pathname: string, signedIn: boolean): DockItemId | null {
  const path = normalizePath(pathname);

  if (path === '/') return 'home';
  if (path === '/login') return 'account';
  if (path === '/app' || (path.startsWith('/app/events/') && path !== '/app/events/new')) {
    return 'events';
  }
  if (path === '/app/events/new') return 'create';
  if (path === '/app/templates') return 'themes';
  if (path === '/app/calendar') return 'calendar';
  if (path === '/app/settings') return 'account';
  // Other workspace routes (cards, future tabs) stay on Events.
  if (path.startsWith('/app')) return 'events';
  return null;
}

/** Whether the dock should render on this pathname. */
export function dockVisibleOn(pathname: string): boolean {
  if (!pathname || pathname === '/') return true;
  if (pathname.startsWith('/app')) return true;
  if (pathname.startsWith('/login')) return true;
  return false;
}
