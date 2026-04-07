import { api } from '../services/api';

let cachedUser = null;
let inFlight = null;

export function clearAuthCache() {
  cachedUser = null;
  inFlight = null;
}

export function logout(navigate) {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
  clearAuthCache();
  navigate('/login', { replace: true });
}

export async function verifyAdminTokenCached({ force = false } = {}) {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    clearAuthCache();
    return null;
  }

  if (!force && cachedUser) return cachedUser;
  if (!force && inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const response = await api.auth.verifyAdminToken();
      const user = response?.user || response?.data?.user || response?.data || response;

      cachedUser = user || null;
      if (cachedUser) {
        localStorage.setItem('admin_user', JSON.stringify(cachedUser));
      }
      return cachedUser;
    } catch (err) {
      if (err?.status === 401) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        clearAuthCache();
        return null;
      }
      clearAuthCache();
      throw err;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

