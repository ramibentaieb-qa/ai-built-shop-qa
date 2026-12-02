/**
 * Creates the products table in the hosted Postgres database (Neon).
 *
 * Run it with `npm run db:schema`. The connection string comes from the
 * DATABASE_URL environment variable, never from the code, and it is never
 * written to the repository.
 */

import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    "DATABASE_URL is missing. Add the Neon connection string to .env.local and run the command again.",
  );
  process.exit(1);
}

const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
const sql = neon(connectionString);

try {
  await sql.query(schema);

  console.log("The products table is ready.");
} catch (error) {
  console.error("The products table could not be created:", error.message);
  process.exit(1);
}
