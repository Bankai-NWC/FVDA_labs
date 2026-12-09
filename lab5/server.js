const express = require('express');
const os = require('os');
const mysql = require('mysql2/promise');
const { Pool } = require('pg');

const app = express();
const PORT = 8080;

const DB_DRIVER = process.env.DB_DRIVER || 'mysql';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || (DB_DRIVER === 'mysql' ? 3306 : 5432));
const DB_NAME = process.env.DB_NAME || 'lab5';
const DB_USER = process.env.DB_USER || 'lab5';
const DB_PASSWORD = process.env.DB_PASSWORD || '';

function getContainerIPv4() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const [name, list] of Object.entries(interfaces)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(`${name}: ${iface.address}`);
      }
    }
  }
  return addresses.length ? addresses.join(', ') : 'немає зовнішніх IPv4';
}

async function fetchStudentRecords() {
  if (DB_DRIVER === 'mysql') {
    let conn;
    try {
      conn = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        charset: 'utf8mb4',
        connectTimeout: 3000
      });
      const [rows] = await conn.query({
        sql: 'SELECT id, full_name, group_code FROM student_record;',
        timeout: 3000
      });
      return { rows, error: null };
    } catch (err) {
      return { rows: [], error: `${err.code || 'ERROR'}: ${err.message}` };
    } finally {
      if (conn) {
        await conn.end().catch(() => {});
      }
    }
  }

  if (DB_DRIVER === 'postgres') {
    const pool = new Pool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      connectionTimeoutMillis: 3000,
      statement_timeout: 3000,
      query_timeout: 3000,
      max: 1
    });
    try {
      const result = await pool.query('SELECT id, full_name, group_code FROM student_record;');
      return { rows: result.rows, error: null };
    } catch (err) {
      return { rows: [], error: `${err.code || 'ERROR'}: ${err.message}` };
    } finally {
      await pool.end().catch(() => {});
    }
  }

  return { rows: [], error: `Невідомий драйвер БД: ${DB_DRIVER}` };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

app.get('/', async (req, res) => {
  const startedAt = Date.now();
  const { rows, error } = await fetchStudentRecords();
  const elapsedMs = Date.now() - startedAt;

  const rowsHtml = rows.length
    ? `<table border="1" cellpadding="6" cellspacing="0">
        <thead><tr><th>ID</th><th>ПІБ студента</th><th>Група</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr><td>${escapeHtml(r.id)}</td><td>${escapeHtml(r.full_name)}</td><td>${escapeHtml(r.group_code)}</td></tr>`).join('')}
        </tbody>
      </table>`
    : '';

  const statusHtml = error
    ? `<div style="color:#b00020;background:#fdecea;padding:10px;border:1px solid #f5c2c7;">
         <strong>Помилка підключення до БД (час відповіді: ${elapsedMs} мс):</strong><br/>
         <code>${escapeHtml(error)}</code>
       </div>`
    : `<div style="color:#0f5132;background:#d1e7dd;padding:10px;border:1px solid #badbcc;">
         <strong>Підключення успішне (час відповіді: ${elapsedMs} мс)</strong>
       </div>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <title>Лабораторна робота 5 — Мережі Docker</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 760px; margin: 24px auto; line-height: 1.5; }
    table { border-collapse: collapse; width: 100%; margin-top: 12px; }
    th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
    th { background: #f4f4f4; }
  </style>
</head>
<body>
  <h2>Лабораторна робота № 5. Мережі Docker</h2>
  <table>
    <tr><th>Студент (автор)</th><td>Вакуленко Георгій Олексійович</td></tr>
    <tr><th>Академічна група</th><td>6.1213-2пі</td></tr>
    <tr><th>Hostname контейнера</th><td><code>${escapeHtml(os.hostname())}</code></td></tr>
    <tr><th>IPv4-адреси контейнера</th><td><code>${escapeHtml(getContainerIPv4())}</code></td></tr>
    <tr><th>Тип СКБД (DB_DRIVER)</th><td><code>${escapeHtml(DB_DRIVER)}</code></td></tr>
    <tr><th>Адреса та порт підключення</th><td><code>${escapeHtml(DB_HOST)}:${escapeHtml(DB_PORT)}</code></td></tr>
    <tr><th>База даних / Користувач</th><td><code>${escapeHtml(DB_NAME)}</code> / <code>${escapeHtml(DB_USER)}</code></td></tr>
  </table>
  <h3>Результат запиту SELECT * FROM student_record</h3>
  ${statusHtml}
  ${rowsHtml}
</body>
</html>`);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on 0.0.0.0:${PORT} (driver=${DB_DRIVER}, host=${DB_HOST}:${DB_PORT})`);
});