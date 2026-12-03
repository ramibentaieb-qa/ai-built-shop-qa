/**
 * The products database
 * ---------------------
 * The products live in a hosted Postgres database (Neon). The connection
 * string comes from the DATABASE_URL environment variable, never from the
 * code, so it is never part of the repository.
 */

import { neon } from "@neondatabase/serverless";

import type { Product } from "@/lib/products";

/** The connection to the database, read from the environment. */
function getClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is missing: the products database is not configured.");
  }

  return neon(connectionString);
}

/** One row of the products table, as the app reads it. */
function toProduct(row: Record<string, unknown>): Product {
  const name = String(row.name);

  return {
    id: String(row.id),
    name,
    description: String(row.description),
    price: Number(row.price),
    image: String(row.image),
    alt: String(row.alt ?? "") || name,
  };
}

/** Every product of the shop, in the order they are shown. */
export async function listProducts(): Promise<Product[]> {
  const sql = getClient();

  const rows = (await sql`
    SELECT id::text AS id, name, description, price::float8 AS price, image, alt
    FROM products
    ORDER BY products.id
  `) as Record<string, unknown>[];

  return rows.map((row) => toProduct(row));
}

/** One product by its id, or null when there is no product with that id. */
export async function findProduct(id: string): Promise<Product | null> {
  const numericId = Number.parseInt(id, 10);

  if (!Number.isInteger(numericId)) {
    // The id of a product is a number, so this one cannot exist.
    return null;
  }

  const sql = getClient();

  const rows = (await sql`
    SELECT id::text AS id, name, description, price::float8 AS price, image, alt
    FROM products
    WHERE id = ${numericId}
    LIMIT 1
  `) as Record<string, unknown>[];

  const row = rows[0];

  return row ? toProduct(row) : null;
}
