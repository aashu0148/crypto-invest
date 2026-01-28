/**
 * SSR Safety Utilities
 * Use these to prevent "window is not defined" and similar errors
 */

/** Returns true if running in the browser */
export const isBrowser = typeof window !== "undefined";

/** Returns true if running on the server */
export const isServer = typeof window === "undefined";

/**
 * Safely access window - returns undefined on server
 * @example
 * const width = safeWindow?.innerWidth ?? 1024;
 */
export const safeWindow = isBrowser ? window : undefined;

/**
 * Safely access localStorage - returns null on server
 * @example
 * const token = safeLocalStorage?.getItem('token');
 */
export const safeLocalStorage = isBrowser ? window.localStorage : null;

/**
 * Safely access sessionStorage - returns null on server
 */
export const safeSessionStorage = isBrowser ? window.sessionStorage : null;

/**
 * Run a function only in the browser
 * @example
 * runOnClient(() => {
 *   window.scrollTo(0, 0);
 * });
 */
export function runOnClient<T>(fn: () => T): T | undefined {
  if (isBrowser) {
    return fn();
  }
  return undefined;
}
