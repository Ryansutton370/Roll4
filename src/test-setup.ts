/**
 * Runs before every spec file (registered as `setupFiles` on the `test`
 * target in angular.json).
 *
 * Why it exists: Node 25+ ships its own Web Storage API. Unless Node is
 * started with `--localstorage-file`, its global `localStorage` is an empty
 * stub with no working methods. The test environment (jsdom, a simulated
 * browser) has a real `localStorage`, but Node's global wins, so every spec
 * that calls `localStorage.clear()` crashed with "Cannot read properties of
 * undefined". Pointing the globals back at jsdom's own storage fixes that on
 * any Node version, and is harmless on Node 24 and older (it re-points them
 * at the same jsdom storage they already used).
 */

// Vitest exposes the jsdom instance it created as a global named `jsdom`.
// The type is declared inline because this is the only place we need it.
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom;

if (dom) {
  for (const key of ['localStorage', 'sessionStorage'] as const) {
    // defineProperty (not plain assignment) because Node defines these
    // globals as getters, which ignore a plain `globalThis.x = ...` write.
    Object.defineProperty(globalThis, key, {
      value: dom.window[key],
      configurable: true,
      writable: true,
    });
  }
}
