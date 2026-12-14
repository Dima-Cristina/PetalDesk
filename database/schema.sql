SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS petaldesk
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE petaldesk;

DROP TABLE IF EXISTS comenzi;
DROP TABLE IF EXISTS ocazii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE ocazii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  ocazie_id INT UNSIGNED NULL,
  nume VARCHAR(100) NOT NULL,
  livrata BOOLEAN NOT NULL DEFAULT FALSE,
  tip ENUM('buchet', 'aranjament', 'planta') NOT NULL DEFAULT 'buchet',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comenzi_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_comenzi_ocazie
    FOREIGN KEY (ocazie_id) REFERENCES ocazii (id) ON DELETE SET NULL,
  INDEX idx_comenzi_user (user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO ocazii (nume) VALUES ('Nuntă'), ('Zi de naștere'), ('Condoleanțe');

INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@petaldesk.local',
   '$2b$10$ZtR/mbaEIuUNDaUrK7/udOem.Kt4LFEnlTxCjEvscNdkKVggIyluy'),
  (2, 'Bogdan Demo', 'bogdan@petaldesk.local',
   '$2b$10$ZtR/mbaEIuUNDaUrK7/udOem.Kt4LFEnlTxCjEvscNdkKVggIyluy');

INSERT INTO comenzi (user_id, ocazie_id, nume, livrata, tip) VALUES
  (1, 1, 'Buchet de trandafiri roșii', FALSE, 'buchet'),
  (1, 1, 'Aranjament floral nuntă', TRUE, 'aranjament'),
  (1, 2, 'Orhidee în ghiveci', FALSE, 'planta'),
  (2, 2, 'Buchet pentru ziua de naștere', FALSE, 'buchet'),
  (2, 3, 'Coroană de condoleanțe', FALSE, 'aranjament');
