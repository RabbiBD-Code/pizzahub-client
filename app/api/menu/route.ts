import { NextResponse } from "next/server"

import { isMenuCategory } from "@/lib/menu"
import { getFeaturedMenuItems, getMenuItems } from "@/lib/menu-queries"

export const dynamic = "force-dynamic"

/**
 * GET /api/menu?category=classic&featured=true&limit=6
 * Public feed of approved, active menu items stored in MongoDB.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categoryParam = searchParams.get("category")
  const featured = searchParams.get("featured") === "true"
  const limitParam = Number(searchParams.get("limit"))
  const limit =
    Number.isInteger(limitParam) && limitParam > 0
      ? Math.min(limitParam, 60)
      : undefined

  if (categoryParam && !isMenuCategory(categoryParam)) {
    return NextResponse.json(
      { error: "Unknown menu category." },
      { status: 400 }
    )
  }

  const category =
    categoryParam && isMenuCategory(categoryParam) ? categoryParam : undefined

  try {
    const items =
      featured && !category
        ? await getFeaturedMenuItems(limit ?? 6)
        : await getMenuItems({ category, limit })

    return NextResponse.json(
      { items, count: items.length },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    )
  } catch (error) {
    console.error("Failed to load menu items from MongoDB:", error)

    return NextResponse.json(
      { error: "The menu is temporarily unavailable. Please try again." },
      { status: 503 }
    )
  }
}
