import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ComandaForm from "../components/ComandaForm.jsx";
import {
  deleteComanda,
  fetchComanda,
  fetchOcazii,
  updateComanda,
} from "../api.js";
import { ETICHETE_TIP } from "../constants.js";
import styles from "./ComandaDetaliuPage.module.css";

export default function ComandaDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comanda, setComanda] = useState(null);
  const [ocazii, setOcazii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchComanda(id), fetchOcazii()])
      .then(([dateComanda, dateOcazii]) => {
        if (!ignore) {
          setComanda(dateComanda);
          setOcazii(dateOcazii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(modificari) {
    const actualizata = await updateComanda(comanda.id, modificari);
    setComanda(actualizata);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${comanda.nume}”?`)) return;
    try {
      await deleteComanda(comanda.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă detaliile comenzii...
      </p>
    );
  }

  if (error && !comanda) {
    return (
      <section className="panel">
        <p className="error" data-testid="detail-error">
          <span data-testid="error">
            Comanda nu a putut fi încărcată: {error}
          </span>
        </p>
        <Link to="/">Înapoi la comenzi</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Înapoi la comenzi
      </Link>
      {editare ? (
        <>
          <h2>Editează comanda</h2>
          <ComandaForm
            ocazii={ocazii}
            initial={comanda}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button className={styles.cancel} onClick={() => setEditare(false)}>
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2
            className={comanda.livrata ? styles.done : undefined}
            data-testid="detail-title"
          >
            {comanda.nume}
          </h2>
          <dl className={styles.fields}>
            <dt>Tip floral</dt>
            <dd>
              <span className={`badge badge-${comanda.tip}`}>
                {ETICHETE_TIP[comanda.tip]}
              </span>
            </dd>
            <dt>Ocazie</dt>
            <dd>{comanda.ocazie_nume ?? "Fără ocazie"}</dd>
            <dt>Status</dt>
            <dd>{comanda.livrata ? "Livrată" : "În pregătire"}</dd>
            <dt>Creată la</dt>
            <dd>{new Date(comanda.created_at).toLocaleString("ro-RO")}</dd>
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button
              className="btn"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}
