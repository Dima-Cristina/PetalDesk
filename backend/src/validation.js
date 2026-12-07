// Validare pe server: datele de la client nu sunt niciodată de încredere.
export const TIPURI = ["buchet", "aranjament", "planta"];
const NUME_MAX = 100;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaComanda(body, { partial = false } = {}) {
  const payload = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const erori = [];
  const date = {};

  if (!partial || payload.nume !== undefined) {
    if (typeof payload.nume !== "string" || payload.nume.trim() === "") {
      erori.push("nume este obligatoriu");
    } else if (payload.nume.trim().length > NUME_MAX) {
      erori.push(`nume are maximum ${NUME_MAX} de caractere`);
    } else {
      date.nume = payload.nume.trim();
    }
  }

  if (!partial || payload.tip !== undefined) {
    const tip = payload.tip === undefined ? "buchet" : payload.tip;
    if (typeof tip !== "string" || !TIPURI.includes(tip)) {
      erori.push(`tip trebuie să fie unul din: ${TIPURI.join(", ")}`);
    } else {
      date.tip = tip;
    }
  }

  if (payload.livrata !== undefined) {
    if (typeof payload.livrata !== "boolean") {
      erori.push("livrata trebuie să fie true sau false");
    } else {
      date.livrata = payload.livrata;
    }
  } else if (!partial) {
    date.livrata = false;
  }

  if (!partial || payload.ocazie_id !== undefined) {
    const c = payload.ocazie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("ocazie_id trebuie să fie un id valid sau null");
    } else {
      date.ocazie_id = c;
    }
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
