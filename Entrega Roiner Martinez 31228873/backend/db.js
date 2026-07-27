// db.js
// Configura el "pool" de conexiones hacia PostgreSQL.
// Un pool reutiliza conexiones abiertas en lugar de crear una nueva
// por cada consulta, lo cual es mas eficiente.

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

// Exportamos el pool para usarlo en cada archivo de rutas
module.exports = pool;
