/**
 * Custom fetch wrapper to automatically attach JWT token for secure API calls.
 * This is crucial in environments like inside an iframe where HttpOnly cookies may be blocked.
 */
export async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("studynook_token");
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(url, {
    ...options,
    headers,
  });
}
