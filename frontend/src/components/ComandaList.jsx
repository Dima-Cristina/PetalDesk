import ComandaCard from "./ComandaCard.jsx";
import styles from "./ComandaList.module.css";

// Receives the list and the functions and passes them to every card.
export default function ComandaList({ comenzi, onToggle, onDelete }) {
  if (comenzi.length === 0) {
    // Afișează o stare goală în locul unei liste goale.
    return (
      <p className="empty" data-testid="empty">
        Nu există nicio comandă.
      </p>
    );
  }

  return (
    // Un card este creat pentru fiecare element din listă.
    <ul className={styles.list}>
      {comenzi.map((comanda) => (
        <ComandaCard
          key={comanda.id}
          comanda={comanda}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
