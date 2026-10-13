/**
 * Base HTTP API client for RepoQuest.
 * Handles timeouts, header configuration, and normalized error responses.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export async function request(endpoint, options = {}) {
  const { timeout = 30000, ...fetchOptions } = options;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...fetchOptions,
      headers: {
        ...defaultHeaders,
        ...fetchOptions.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(id);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: { message: `HTTP Error ${response.status}: ${response.statusText}` } };
      }
      throw new Error(errorData?.error?.message || `Request failed with status ${response.status}`);
    }

    return await response.json();
  } catch (err) {
    clearTimeout(id);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out after 30 seconds.');
    }
    throw err;
  }
}
