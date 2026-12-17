// Keep application routes rooted at /, even on a project subdirectory.
const base = import.meta.env.BASE_URL;

export function siteUrl(path: string) {
  return path.startsWith('/') && !path.startsWith('//') && !path.startsWith(base)
    ? base + path.slice(1)
    : path;
}

export function sitePath() {
  const path = window.location.pathname;
  return path.startsWith(base) ? '/' + path.slice(base.length) : path;
}
