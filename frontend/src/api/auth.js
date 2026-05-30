// En dev, le proxy Vite envoie /api vers le backend (pas de CORS).
// En prod, définir VITE_API_URL (ex: https://api.example.com) si le backend est sur un autre domaine.
const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Erreur API (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export async function signup({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse(response);
}

export async function loginRequest(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login/json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse(response);
}

