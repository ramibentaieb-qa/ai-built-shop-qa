/**
 * The products routes
 * -------------------
 * The products page and the product details page read their products from the
 * API routes, so the shop shows what the database holds.
 */

import { headers } from "next/headers";

import type { Product } from "@/lib/products";

export type ProductsResult =
  | { status: "ok"; products: Product[] }
  | { status: "error"; message: string };

export type ProductResult =
  | { status: "ok"; product: Product }
  | { status: "not-found" }
  | { status: "error"; message: string };

/** The address of the running app, so the pages can read their own routes. */
async function getOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");

  if (!host) {
    return "http://localhost:3000";
  }

  const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const protocol = headerList.get("x-forwarded-proto") ?? (isLocal ? "http" : "https");

  return `${protocol}://${host}`;
}

/** The message of a route that did not answer well. */
async function readError(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => null);

  return typeof body?.error === "string" ? body.error : fallback;
}

/** Every product, read from the products route. */
export async function fetchProducts(): Promise<ProductsResult> {
  const origin = await getOrigin();

  try {
    const response = await fetch(`${origin}/api/products`, { cache: "no-store" });

    if (!response.ok) {
      return {
        status: "error",
        message: await readError(response, "The products could not be loaded."),
      };
    }

    const body = await response.json();

    return {
      status: "ok",
      products: Array.isArray(body) ? (body as Product[]) : [],
    };
  } catch {
    return {
      status: "error",
      message: "The products could not be loaded. The products database is not reachable.",
    };
  }
}

/** One product, read from the product route. */
export async function fetchProduct(id: string): Promise<ProductResult> {
  const origin = await getOrigin();

  try {
    const response = await fetch(`${origin}/api/products/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });

    if (response.status === 404) {
      return { status: "not-found" };
    }

    if (!response.ok) {
      return {
        status: "error",
        message: await readError(response, "The product could not be loaded."),
      };
    }

    return { status: "ok", product: (await response.json()) as Product };
  } catch {
    return {
      status: "error",
      message: "The product could not be loaded. The products database is not reachable.",
    };
  }
}
