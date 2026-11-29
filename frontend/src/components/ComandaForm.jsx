import { useState } from "react";
import { TIPURI } from "../constants.js";
import styles from "./ComandaForm.module.css";
// Limitează lungimea numelui atât în UI, cât și prin validare.
const NUME_MAX = 100;

export default function ComandaForm({ onAdd }) {
  // Păstrează valorile câmpurilor și stările formularului.
  const [nume, setNume] = useState("");
  const [tip, setTip] = useState("buchet");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    // Curăță spațiile și verifică validitatea numelui.
    const numeCurat = nume.trim();
    if (numeCurat === "") return "Numele comenzii este obligatoriu.";
    if (numeCurat.length > NUME_MAX) {
      return `Numele comenzii poate avea maximum ${NUME_MAX} de caractere.`;
    }
    return "";
  }

  async function handleSubmit(e) {
    // Oprește reîncărcarea paginii și dublul submit.
    e.preventDefault();
    if (trimite) return;

    const mesaj = valideaza();
    if (mesaj) {
      // Nu trimite cereri către API când validarea identifică o eroare.
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      // Construiește obiectul comenzii și delegă salvarea paginii părinți.
      await onAdd({ nume: nume.trim(), tip, livrata: false });
      // Golește câmpurile doar după salvarea cu succes.
      setNume("");
      setTip("buchet");
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  const numeInvalid =
    // Marchează câmpul invalid vizual pentru utilizator.
    Boolean(eroare) &&
    (nume.trim() === "" || nume.trim().length > NUME_MAX);

  return (
    // Formularul controlat are un singur flux de intrare și salvare.
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      <label>
        Numele comenzii
        {/* Valoarea este păstrată în starea React. */}
        <input
          type="text"
          value={nume}
          onChange={(e) => setNume(e.target.value)}
          placeholder="Ex.: Buchet de lalele"
          required
          maxLength={NUME_MAX}
          aria-invalid={numeInvalid}
          data-testid="form-title"
        />
      </label>
      <label>
        Tipul florilor
        {/* Selectul generează opțiuni din configurația comună. */}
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
      {eroare && (
        // Mesajul afișează atît erorile de validare, cât și cele API.
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}
      {/* Dezactivează butonul în timpul salvării pentru a preveni duplicatele. */}
      <button type="submit" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : "Adaugă comanda"}
      </button>
    </form>
  );
}
