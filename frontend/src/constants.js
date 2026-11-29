// Tipurile florale disponibile în formular și afișarea lor prietenoasă.
export const TIPURI = [
  { value: "buchet", label: "Buchet" },
  { value: "aranjament", label: "Aranjament floral" },
  { value: "planta", label: "Plantă în ghiveci" },
];

export const ETICHETE_TIP = Object.fromEntries(
  // Creează un dicționar valoră -> etichetă pentru afișarea rapidă.
  TIPURI.map((tip) => [tip.value, tip.label])
);
