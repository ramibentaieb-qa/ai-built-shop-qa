import { NextResponse } from "next/server";

import { findProduct } from "@/lib/product-db";

/** The products are read from the database, so the page is never a build-time one. */
export const dynamic = "force-dynamic";

type ProductRouteProps = {
  params: Promise<{ id: string }>;
};

/** One product by its id, as JSON. */
export async function GET(_request: Request, { params }: ProductRouteProps) {
  const { id } = await params;

  try {
    const product = await findProduct(id);

    if (!product) {
      return NextResponse.json(
        { error: `There is no product with the id "${id}".` },
        { status: 404 },
      );
    }

    return NextResponse.json(product);
  } catch {
    return NextResponse.json(
      { error: "The products database is not reachable. Please try again later." },
      { status: 500 },
    );
  }
}
