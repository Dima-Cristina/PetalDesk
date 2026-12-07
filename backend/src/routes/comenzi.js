import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaComanda } from "../validation.js";

const router = Router();
const DEMO_USER_ID = 1;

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
  const comanda = await getComanda(id, DEMO_USER_ID);
  if (!comanda) {
    res.status(404).json({ error: "Comanda nu există" });
    return null;
  }
  return comanda;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_COMANDA} WHERE c.user_id = ? ORDER BY c.livrata ASC, c.created_at DESC, c.id DESC`,
    [DEMO_USER_ID]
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
    [DEMO_USER_ID, date.ocazie_id, date.nume, date.livrata, date.tip]
  );
  res.status(201).json(await getComanda(result.insertId, DEMO_USER_ID));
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
    [...coloane.map((col) => date[col]), comanda.id, DEMO_USER_ID]
  );
  res.json(await getComanda(comanda.id, DEMO_USER_ID));
});

router.delete("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;
  await pool.query("DELETE FROM comenzi WHERE id = ? AND user_id = ?", [
    comanda.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;
