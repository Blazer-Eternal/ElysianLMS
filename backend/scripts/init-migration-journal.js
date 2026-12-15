/**
 * One-off repair for the SequelizeMeta journal.
 *
 * This database was created with sequelize.sync(), and a previous partial
 * `db:migrate` run recorded applied migrations WITH the `.js` suffix (the
 * form sequelize-cli matches on). This script normalizes the journal to
 * that form: every migration file except the pending 20261214 batch is
 * recorded as applied, so `db:migrate` runs only the new batch.
 */
const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "..", ".env"), quiet: true });

const PENDING_PREFIX = "20261214";
const migrationsDir = path.resolve(__dirname, "..", "src", "migrations");

async function main() {
  const all = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".js"))
    .sort();

  const applied = all.filter((file) => !file.startsWith(PENDING_PREFIX));

  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  await client.connect();
  try {
    await client.query(
      'CREATE TABLE IF NOT EXISTS "SequelizeMeta" ("name" VARCHAR(255) NOT NULL UNIQUE PRIMARY KEY)'
    );

    // Drop both legacy spellings (bare and suffixed) so only the canonical
    // `.js` form remains.
    await client.query('DELETE FROM "SequelizeMeta"');

    for (const file of applied) {
      await client.query('INSERT INTO "SequelizeMeta" (name) VALUES ($1)', [file]);
    }

    const { rows } = await client.query('SELECT name FROM "SequelizeMeta" ORDER BY name');
    console.log(`SequelizeMeta normalized: ${rows.length} applied, ${all.length - applied.length} pending.`);
    console.log("Pending:");
    console.log(all.filter((f) => f.startsWith(PENDING_PREFIX)).join("\n"));
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
