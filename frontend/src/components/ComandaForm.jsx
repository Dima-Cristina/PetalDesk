import { useState } from "react";
import { TIPURI } from "../constants.js";
import styles from "./ComandaForm.module.css";

const NUME_MAX = 100;
const GOL = { nume: "", tip: "buchet", ocazie_id: null, livrata: false };

export default function ComandaForm({
  ocazii = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă comanda",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [nume, setNume] = useState(initial.nume);
  const [tip, setTip] = useState(initial.tip);
  const [ocazieId, setOcazieId] = useState(initial.ocazie_id);
  const [livrata, setLivrata] = useState(initial.livrata);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const text = nume.trim();
    if (text === "") return "Numele comenzii este obligatoriu.";
    if (text.length > NUME_MAX) {
      return `Numele comenzii poate avea maximum ${NUME_MAX} de caractere.`;
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({
        nume: nume.trim(),
        tip,
        ocazie_id: ocazieId,
        livrata,
      });
      if (resetDupaSalvare) {
        setNume(GOL.nume);
        setTip(GOL.tip);
        setOcazieId(GOL.ocazie_id);
        setLivrata(GOL.livrata);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      <label>
        Numele comenzii
        <input
          type="text"
          value={nume}
          onChange={(e) => setNume(e.target.value)}
          placeholder="Ex.: Buchet de lalele"
          maxLength={NUME_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>
      <label>
        Tipul florilor
        <select
          value={tip}
          onChange={(e) => setTip(e.target.value)}
          data-testid="form-tip"
        >
          {TIPURI.map((optiune) => (
            <option key={optiune.value} value={optiune.value}>
              {optiune.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Ocazia
        <select
          value={ocazieId ?? ""}
          onChange={(e) =>
            setOcazieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-ocazie_id"
        >
          <option value="">Fără ocazie</option>
          {ocazii.map((ocazie) => (
            <option key={ocazie.id} value={ocazie.id}>
              {ocazie.nume}
            </option>
          ))}
        </select>
      </label>
      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={livrata}
            onChange={(e) => setLivrata(e.target.checked)}
            data-testid="form-livrata"
          />
          Livrată
        </label>
      )}
      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}
      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
