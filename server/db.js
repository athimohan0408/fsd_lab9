import dotenv from "dotenv";
dotenv.config();
import mysql from "mysql2";
import fs from "fs";
import path from "path";

/*
  db.js reads DB connection values from env vars.
  Render will provide these env vars via the dashboard.
  CA certificate will be supplied as the CA_CERTIFICATE env var.
*/

function getCa() {
  // If running locally you may keep cert in certs/ca.pem
  if (process.env.CA_CERTIFICATE) {
    // Render: CA certificate supplied directly as env var string
    return process.env.CA_CERTIFICATE;
  }
  // Local dev fallback (if you have cert stored in certs/ca.pem)
  const localPath = path.join("certs", "ca.pem");
  if (fs.existsSync(localPath)) {
    return fs.readFileSync(localPath);
  }
  // No cert available
  return undefined;
}

export default new Promise((resolve, reject) => {
  const sslCa = getCa();
  const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: sslCa ? { ca: sslCa, rejectUnauthorized: false } : undefined
  });

  connection.connect((err) => {
    if (err) {
      console.error("Error connecting to Aiven MySQL:", err);
      reject(err);
      return;
    }
    console.log("Connected to Aiven MySQL database!");
    resolve(connection);
  });
});
