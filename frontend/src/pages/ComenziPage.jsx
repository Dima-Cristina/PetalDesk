import { useEffect, useState } from "react";
import {
  createComanda,
  deleteComanda,
  fetchComenzi,
  fetchOcazii,
  updateComanda,
} from "../api.js";
import ComandaForm from "../components/ComandaForm.jsx";
import ComandaList from "../components/ComandaList.jsx";
import styles from "./ComenziPage.module.css";

export default function ComenziPage() {
  // Separă datele, încărcarea și erorile interfeței.
  const [comenzi, setComenzi] = useState([]);
  const [ocazii, setOcazii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Protejează starea împotriva răspunsurilor după ieșirea din pagină.
    let ignore = false;

    async function load() {
      try {
        const [data, dateOcazii] = await Promise.all([
          fetchComenzi(),
          fetchOcazii(),
        ]);
        // Actualizează lista numai dacă cererea este încă relevantă.
        if (!ignore) {
          setComenzi(data);
          setOcazii(dateOcazii);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleAdd(comanda) {
    // Salvează comanda în API, apoi o adaugă la lista din memorie.
    const creata = await createComanda(comanda);
    setComenzi((prev) => [creata, ...prev]);
    setError(null);
  }

  async function handleToggleLivrata(id) {
    // Găsește comanda curentă înainte de a inversa statusul de livrare.
    const comanda = comenzi.find((c) => c.id === id);
    if (!comanda) return;

    try {
      const actualizata = await updateComanda(id, {
        livrata: !comanda.livrata,
      });
      // Înlocuiește numai obiectul modificat pentru o actualizare imutabilă.
      setComenzi((prev) =>
        prev.map((c) => (c.id === id ? actualizata : c))
      );
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      // Șterge prima dată în API, apoi elimină obiectul din UI.
      await deleteComanda(id);
      setComenzi((prev) => prev.filter((c) => c.id !== id));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const inPregatire = comenzi.filter((comanda) => !comanda.livrata).length;

  return (
    <div className={styles.grid}>
      <section className="panel">
        <h2>Adaugă o comandă florală</h2>
        <ComandaForm ocazii={ocazii} onSubmit={handleAdd} />
      </section>
      <section className="panel">
        <h2>Comenzile mele</h2>
        <p className={styles.summary}>
          {comenzi.length} comenzi, dintre care {inPregatire} în pregătire
        </p>
        {loading && (
          <p className="info" data-testid="loading">
            Se încarcă comenzile...
          </p>
        )}
        {error && (
          <p className="error" data-testid="error">
            Nu am putut comunica cu serverul: {error}. Verifică dacă{" "}
            <code>npm run api</code> rulează.
          </p>
        )}
        {!loading && (
          <ComandaList
            comenzi={comenzi}
            onToggle={handleToggleLivrata}
            onDelete={handleDelete}
          />
        )}
      </section>
    </div>
  );
}
