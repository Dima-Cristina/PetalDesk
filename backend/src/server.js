import "dotenv/config";
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  process.exit(1);
}

for (let attempt = 1; attempt <= 30; attempt += 1) {
  try {
    await pool.query("SELECT 1");
    console.log("Conectat la MariaDB");
    break;
  } catch (err) {
    if (attempt === 30) {
      console.error("Nu mă pot conecta la baza de date:", err.message);
      process.exit(1);
    }
    console.warn(`Baza de date nu este disponibilă (încercarea ${attempt}/30).`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
