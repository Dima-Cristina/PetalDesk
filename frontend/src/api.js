// All HTTP requests live here; components never call fetch directly.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

async function request(path, options = {}) {
  // Trimite cererea către API și configurează formatul JSON.
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  // Răspunsurile fără conținut nu au un corp JSON de citit.
  return res.status === 204 ? null : res.json();
}

export function fetchComenzi() {
  // Încarcă lista completă de comenzi.
  return request("/comenzi");
}

export function fetchComanda(id) {
  // Încarcă comanda identificată prin id.
  return request(`/comenzi/${id}`);
}

export function createComanda(comanda) {
  // Adaugă o comandă nouă în baza locală JSON Server.
  return request("/comenzi", {
    method: "POST",
    body: JSON.stringify(comanda),
  });
}

export function updateComanda(id, changes) {
  return request(`/comenzi/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteComanda(id) {
  return request(`/comenzi/${id}`, { method: "DELETE" });
}

export function fetchOcazii() {
  return request("/ocazii");
}
