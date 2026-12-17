import { db } from "./db.js";

const pool = db.promise();

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`user\` (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      email VARCHAR(320) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      img TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      \`desc\` MEDIUMTEXT NOT NULL,
      img TEXT,
      cat VARCHAR(45),
      date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      uid INT NOT NULL,
      FOREIGN KEY (uid) REFERENCES \`user\` (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log("Blog tables are ready.");
} catch (error) {
  console.error("Could not initialize blog tables:", error.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
