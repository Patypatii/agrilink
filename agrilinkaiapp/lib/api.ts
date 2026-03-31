import { getToken, clearAuth } from './auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchFromAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const token = await getToken();
    const isFormData = options.body instanceof FormData;
    
    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string>),
    };

    // Only set application/json if not already set and not FormData
    if (!headers['Content-Type'] && !isFormData) {
      headers['Content-Type'] = 'application/json';
    } else if (headers['Content-Type'] === 'multipart/form-data' || isFormData) {
      // Fetch will set the boundary automatically if we don't manually set Content-Type
      delete headers['Content-Type'];
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      await clearAuth();
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
}

export { API_URL };
