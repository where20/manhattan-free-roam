// The path the built site is served under.
//
// Vite fills BASE_URL in at build time: '/' for the dev server or a site on the domain
// root, '/<repository>/' for a GitHub project page (the build passes BASE_PATH). Every
// file the game loads at runtime has to go through it, or the requests leave the site
// and 404.
export const BASE = import.meta.env?.BASE_URL || '/';

// A file inside public/, given without the leading slash.
export function asset(path) {
  return BASE + String(path).replace(/^\//, '');
}
