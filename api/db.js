import dotenv from "dotenv";
import mysql from "mysql2";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)), quiet: true });

if (process.env.RAILWAY_ENVIRONMENT_ID && !process.env.MYSQL_URL) {
  throw new Error("Set MYSQL_URL on the Railway web service to reference MySQL.MYSQL_URL.");
}

const url = process.env.MYSQL_URL;
const config = url ? { uri: url } : {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

// MySQL 8 may request a full password exchange on the first connection.
// Limit key retrieval to the local machine and Railway's private network.
const host = url ? new URL(url).hostname : config.host;
export const db = mysql.createPool({
  ...config,
  allowPublicKeyRetrieval: ["localhost", "127.0.0.1", "::1", "[::1]"].includes(host) ||
    Boolean(host?.endsWith(".railway.internal")),
});
