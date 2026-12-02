/**
 * Authenticated fetch wrapper for legacy Admin components.
 * Automatically injects Authorization: Bearer <token> from sessionStorage/localStorage
 * whenever calling protected /api/* routes.
 */
export function adminAuthFetch(url, options = {}) {
  const token =
    sessionStorage.getItem('triai_admin_token') ||
    localStorage.getItem('ownerToken') ||
    localStorage.getItem('token') ||
    '';

  const headers = { ...(options.headers || {}) };
  if (token && !headers['Authorization'] && !headers['authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return window.fetch(url, {
    ...options,
    headers
  });
}

export default adminAuthFetch;
