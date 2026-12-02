/**
 * Fills the products table with the products the shop shows today.
 *
 * Run it with `npm run db:seed`. The connection string comes from the
 * DATABASE_URL environment variable, never from the code. The script can be
 * run again: a product that is already there is updated, never duplicated.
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

/** The products the shop shows today, the same ones the pages show. */
const products = JSON.parse(
  await readFile(new URL("../src/data/products.json", import.meta.url), "utf8"),
);

const sql = neon(connectionString);

try {
  for (const product of products) {
    await sql`
      INSERT INTO products (id, name, description, price, image, alt)
      VALUES (${Number(product.id)}, ${product.name}, ${product.description}, ${product.price}, ${product.image}, ${product.alt})
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        price = EXCLUDED.price,
        image = EXCLUDED.image,
        alt = EXCLUDED.alt
    `;
  }

  console.log(`${products.length} products are in the database.`);
} catch (error) {
  console.error("The products could not be seeded:", error.message);
  process.exit(1);
}
