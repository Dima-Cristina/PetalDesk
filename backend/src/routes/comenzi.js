import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaComanda } from "../validation.js";

const router = Router();
// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

const SELECT_COMANDA = `
  SELECT c.id, c.nume, c.livrata, c.tip, c.ocazie_id,
         o.nume AS ocazie_nume, c.created_at
  FROM comenzi c
  LEFT JOIN ocazii o ON o.id = c.ocazie_id
`;

function mapComanda(row) {
  return { ...row, livrata: Boolean(row.livrata) };
}

async function getComanda(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_COMANDA} WHERE c.id = ? AND c.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapComanda(rows[0]) : null;
}

async function loadComanda(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const comanda = await getComanda(id, req.user.id);
  if (!comanda) {
    res.status(404).json({ error: "Comanda nu există" });
    return null;
  }
  return comanda;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_COMANDA} WHERE c.user_id = ? ORDER BY c.livrata ASC, c.created_at DESC, c.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapComanda));
});

router.get("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (comanda) res.json(comanda);
});

router.post("/", async (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const [result] = await pool.query(
    `INSERT INTO comenzi (user_id, ocazie_id, nume, livrata, tip)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, date.ocazie_id, date.nume, date.livrata, date.tip]
  );
  res.status(201).json(await getComanda(result.insertId, req.user.id));
});

router.patch("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;

  const { erori, date } = valideazaComanda(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const coloane = Object.keys(date);
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE comenzi SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), comanda.id, req.user.id]
  );
  res.json(await getComanda(comanda.id, req.user.id));
});

router.delete("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;
  await pool.query("DELETE FROM comenzi WHERE id = ? AND user_id = ?", [
    comanda.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
