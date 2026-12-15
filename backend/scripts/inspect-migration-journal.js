const { Client } = require("pg");
require("dotenv").config({ quiet: true });

async function main() {
  const c = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  await c.connect();

  const db = await c.query("SELECT current_database() AS db");
  console.log("database:", db.rows[0].db);

  const meta = await c.query('SELECT name, count(*) OVER () AS total FROM "SequelizeMeta" ORDER BY name');
  console.log("SequelizeMeta rows:", meta.rows[0]?.total ?? 0);
  console.log(meta.rows.map((r) => r.name).join("\n"));

  // Which of the 24 migration files are NOT recorded?
  const fs = require("fs");
  const files = fs
    .readdirSync("src/migrations")
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""));
  const recorded = new Set(meta.rows.map((r) => r.name));
  console.log("\nNOT recorded:");
  console.log(files.filter((f) => !recorded.has(f)).join("\n") || "(none)");

  await c.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
