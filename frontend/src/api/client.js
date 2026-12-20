// Online, the backend has its own address. On your own computer this is empty.
const BACKEND = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

// Every call to the backend goes through here, so errors always look the same.
// The error has a message to show, and "fields" when a form was filled in wrongly.
export async function callApi(path, { method = 'GET', body, headers } = {}) {
  let response;
  try {
    response = await fetch(`${BACKEND}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error?.message ?? 'The server is not available. Try again soon.');
    error.status = response.status;
    error.fields = data?.error?.fields ?? {};
    throw error;
  }
  return data;
}
