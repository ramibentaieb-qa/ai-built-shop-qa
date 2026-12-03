import { NextResponse } from "next/server";

import { listProducts } from "@/lib/product-db";

/** The products are read from the database, so the page is never a build-time one. */
export const dynamic = "force-dynamic";

/** Every product of the shop, as JSON. */
export async function GET() {
  try {
    const products = await listProducts();

    return NextResponse.json(products);
  } catch {
    return NextResponse.json(
      { error: "The products database is not reachable. Please try again later." },
      { status: 500 },
    );
  }
}
