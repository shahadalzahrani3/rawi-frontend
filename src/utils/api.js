// One place for every call to the back end.
// Online, set VITE_API_URL to the live API address. Locally the default is used.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

function readToken() {
  try {
    return JSON.parse(sessionStorage.getItem("rawiDemoUser") || "null")?.token;
  } catch {
    return null;
  }
}

// Returns "data" from the server, or throws an error with "status" and "details"
export async function apiRequest(path, { method = "GET", body } = {}) {
  const token = readToken();

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.message || "Request failed");
    error.status = response.status;
    error.details = result?.details;
    throw error;
  }

  return result.data;
}