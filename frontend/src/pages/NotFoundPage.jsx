import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    // Folosește o pagină dedicată pentru orice rută neconfigurată.
    <section className="panel" data-testid="not-found">
      <h2>Pagina nu există</h2>
      <p className="info">
        Adresa accesată nu corespunde unei pagini PetalDesk.
      </p>
      <Link to="/">Înapoi la comenzi</Link>
    </section>
  );
}
