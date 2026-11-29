// Routează pagina aplicației în funcție de adresa din browser.
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ComenziPage from "./pages/ComenziPage.jsx";
import ComandaDetaliuPage from "./pages/ComandaDetaliuPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    // Layout-ul comun este păstrat pentru toate paginile aplicației.
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ComenziPage />} />
        <Route path="/comenzi/:id" element={<ComandaDetaliuPage />} />
        <Route path="/despre" element={<DesprePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
