import {routes} from '@/routes';

/** Router state of the login page: the protected page the user was sent away from. */
export type ReturnToState = {from?: string};

/**
 * Where to go after login: the page from the router state, or home. Only app paths are
 * accepted ("/tasks/…", not "//evil.com", "/\evil.com" or a full URL), so it can never leave
 * the app. The browser's URL parser decides, because it reads a backslash as a slash.
 */
export const returnTo = (state: unknown): string => {
  const from = (state as ReturnToState | null)?.from;
  const isAppPath =
    typeof from === 'string' &&
    from.startsWith('/') &&
    new URL(from, window.location.origin).origin === window.location.origin;

  return isAppPath ? from : routes.home;
};
