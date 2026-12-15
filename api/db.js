import "dotenv/config";
import mysql from "mysql2"

// export const db = mysql.createPool({
//     host: "127.0.0.1",
//     allowPublicKeyRetrieval: true,
//     user: "root",
//     password: "User123",
//     database: "blog"
// })

export const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

