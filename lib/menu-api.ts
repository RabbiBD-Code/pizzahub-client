import {
  isMenuCategory,
  isMenuItemStatus,
  type MenuCategorySlug,
  type MenuItem,
  type MenuItemStatus,
} from "@/lib/menu"

/**
 * Server-side client for the standalone PizzaHub Express API.
 *
 * `MENU_API_URL` points at the backend (for example http://localhost:5000).
 * The public menu page reads through this helper so the Express service stays
 * the single HTTP source for public menu data.
 */
const MENU_API_PATH = "/api/menu"

type MenuApiPayload = {
  items?: unknown
  total?: number
  page?: number
  pageSize?: number
  pageCount?: number
}

export type MenuItemsOptions = {
  category?: MenuCategorySlug
  limit?: number
  search?: string
  location?: string
  sort?: string
  page?: number
  pageSize?: number
  /** Fetch every match in one request instead of a single page. */
  all?: boolean
}

export type MenuItemsResult = {
  items: MenuItem[]
  total: number
  page: number
  pageCount: number
}

function resolveMenuApiBaseUrl(): string {
  const configured = process.env.MENU_API_URL?.trim()

  if (!configured) {
    throw new Error(
      "MENU_API_URL is not configured. Add it to the server environment (for example http://localhost:5000)."
    )
  }

  return configured.replace(/\/+$/, "")
}

function normalizeMenuItem(value: unknown): MenuItem | null {
  if (!value || typeof value !== "object") return null

  const item = value as Record<string, unknown>
  const { id, name, slug, price, category } = item

  if (typeof id !== "string" || id.length === 0) return null
  if (typeof name !== "string" || name.length === 0) return null
  if (typeof slug !== "string" || slug.length === 0) return null
  if (typeof price !== "number" || !Number.isFinite(price)) return null
  if (!isMenuCategory(category)) return null

  const status: MenuItemStatus = isMenuItemStatus(item.status)
    ? item.status
    : item.isActive === false
      ? "rejected"
      : "approved"

  return {
    id,
    name,
    slug,
    description: typeof item.description === "string" ? item.description : "",
    price,
    category,
    image:
      typeof item.image === "string" && item.image.length > 0
        ? item.image
        : "/images/hero-pizza.jpg",
    rating: typeof item.rating === "number" ? item.rating : 0,
    reviewCount: typeof item.reviewCount === "number" ? item.reviewCount : 0,
    prepTimeMinutes:
      typeof item.prepTimeMinutes === "number" ? item.prepTimeMinutes : 20,
    isVegetarian: item.isVegetarian === true,
    isSpicy: item.isSpicy === true,
    vendorId: typeof item.vendorId === "string" ? item.vendorId : undefined,
    vendorName:
      typeof item.vendorName === "string" ? item.vendorName : undefined,
    location: typeof item.location === "string" ? item.location : undefined,
    status,
    isActive: item.isActive !== false,
    createdAt: typeof item.createdAt === "string" ? item.createdAt : undefined,
  }
}

/** Fetches approved, active menu items from the Express API. */
export async function getMenuItemsFromApi({
  category,
  limit,
  search,
  location,
  sort,
  page,
  pageSize,
  all,
}: MenuItemsOptions = {}): Promise<MenuItem[]> {
  const result = await queryMenuItems({
    category,
    limit,
    search,
    location,
    sort,
    page,
    pageSize,
    all,
  })

  return result.items
}

/**
 * Same read, but also returns the pagination the list header and the
 * "load more" controls need.
 */
export async function queryMenuItems({
  category,
  limit,
  search,
  location,
  sort,
  page,
  pageSize,
  all,
}: MenuItemsOptions = {}): Promise<MenuItemsResult> {
  const url = new URL(`${resolveMenuApiBaseUrl()}${MENU_API_PATH}`)

  if (category) url.searchParams.set("category", category)
  if (limit && limit > 0) {
    url.searchParams.set("limit", String(Math.min(limit, 60)))
  }
  if (search?.trim()) url.searchParams.set("search", search.trim())
  if (location?.trim()) url.searchParams.set("location", location.trim())
  if (sort) url.searchParams.set("sort", sort)
  if (page && page > 1) url.searchParams.set("page", String(page))

  if (all) {
    // No window: the API returns every match and reports pageCount 1.
    url.searchParams.set("pageSize", "all")
  } else if (pageSize && pageSize > 0) {
    url.searchParams.set("pageSize", String(Math.min(pageSize, 60)))
  }

  const response = await fetch(url, {
    cache: "no-store",
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    throw new Error(`Menu API request failed with status ${response.status}.`)
  }

  const payload = (await response.json()) as MenuApiPayload

  if (!Array.isArray(payload.items)) {
    throw new Error("Menu API returned an unexpected payload.")
  }

  const items = payload.items
    .map(normalizeMenuItem)
    .filter((item): item is MenuItem => item !== null)

  return {
    items,
    total: typeof payload.total === "number" ? payload.total : items.length,
    page: typeof payload.page === "number" ? payload.page : 1,
    pageCount: typeof payload.pageCount === "number" ? payload.pageCount : 1,
  }
}
