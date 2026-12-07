// Rezolvă linkurile de navigare și aduce etichetele tipurilor florale.
import { Link } from "react-router-dom";
import { ETICHETE_TIP } from "../constants.js";
import styles from "./ComandaCard.module.css";

export default function ComandaCard({ comanda, onToggle, onDelete }) {
  return (
    // Stilul livrat este aplicat dinamic pe întreaga card.
    <li
      className={comanda.livrata ? `${styles.card} ${styles.done}` : styles.card}
      data-testid="item"
      data-id={comanda.id}
    >
      <div className={styles.main}>
        {/* Checkbox-ul transmite id-ul comenzii de marcat sau demarcat. */}
        <input
          type="checkbox"
          checked={comanda.livrata}
          onChange={() => onToggle(comanda.id)}
          aria-label={`Marchează ${comanda.nume} ca livrată`}
          data-testid="item-toggle"
        />
        <div>
          {/* Titlul este și link către pagina de detalii. */}
          <h3 data-testid="item-title">
            <Link
              to={`/comenzi/${comanda.id}`}
              className={styles.title}
              data-testid="item-link"
            >
              {comanda.nume}
            </Link>
          </h3>
          <span className={`badge badge-${comanda.tip}`}>
            {ETICHETE_TIP[comanda.tip]}
          </span>
          {comanda.ocazie_nume && (
            <span className={styles.ocazie}>{comanda.ocazie_nume}</span>
          )}
        </div>
      </div>
      {/* Butonul solicită ștergerea comenzii curente. */}
      <button
        className="btn-danger"
        onClick={() => onDelete(comanda.id)}
        aria-label={`Șterge ${comanda.nume}`}
        data-testid="item-delete"
      >
        Șterge
      </button>
    </li>
  );
}
