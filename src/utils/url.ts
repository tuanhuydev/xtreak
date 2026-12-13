const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;
const LOCAL_HOST = /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/i;

/**
 * Turns a configured API base into an absolute URL. A value without a scheme
 * (e.g. `api.mfex-shell.com`) would otherwise resolve against the page and
 * produce `https://<shell>/dashboard/api.mfex-shell.com/xtreak/habits`.
 */
export const normalizeBaseUrl = (raw: string | undefined, fallback: string) => {
  const value = (raw ?? '').trim() || fallback;
  const absolute = HAS_SCHEME.test(value)
    ? value
    : `${LOCAL_HOST.test(value) ? 'http' : 'https'}://${value.replace(/^\/+/, '')}`;
  return absolute.replace(/\/+$/, '');
};
