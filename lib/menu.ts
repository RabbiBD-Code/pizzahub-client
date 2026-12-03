export const MENU_COLLECTION = "menuItems"

export const MENU_CATEGORIES = [
  {
    slug: "classic",
    label: "Classic",
    description: "The time-honoured slices everyone knows and loves.",
  },
  {
    slug: "vegetarian",
    label: "Vegetarian",
    description: "Garden-fresh toppings piled high on every pie.",
  },
  {
    slug: "meat-lovers",
    label: "Meat Lovers",
    description: "Loaded with smoky, savoury, seriously generous cuts.",
  },
  {
    slug: "specialty",
    label: "Specialty",
    description: "Chef-crafted recipes for the more adventurous bite.",
  },
  {
    slug: "sides",
    label: "Sides",
    description: "Crispy, cheesy and made for sharing.",
  },
  {
    slug: "beverages-desserts",
    label: "Beverages & Desserts",
    description: "Sweet finishes and refreshing sips to complete the meal.",
  },
] as const

export type MenuCategory = (typeof MENU_CATEGORIES)[number]
export type MenuCategorySlug = MenuCategory["slug"]

export const MENU_ITEM_STATUSES = ["pending", "approved", "rejected"] as const

export type MenuItemStatus = (typeof MENU_ITEM_STATUSES)[number]

export type MenuItemReview = {
  customerId: string
  customerName: string
  customerImage?: string
  rating: number
  comment: string
  createdAt: string | null
}

export type MenuItem = {
  id: string
  name: string
  slug: string
  description: string
  price: number
  category: MenuCategorySlug
  image: string
  rating: number
  reviewCount: number
  prepTimeMinutes: number
  isVegetarian: boolean
  isSpicy: boolean
  vendorId?: string
  vendorName?: string
  location?: string
  status?: MenuItemStatus
  isActive?: boolean
  createdAt?: string
  /** Newest first; only present on the detail endpoint. */
  reviews?: MenuItemReview[]
}

/** Sort options supported by `GET /api/menu` (plus the default ordering). */
export const MENU_SORTS = [
  { key: "", label: "Recommended" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rating", label: "Top rated" },
  { key: "newest", label: "Newest first" },
] as const

export type MenuSortKey = (typeof MENU_SORTS)[number]["key"]

/** True when the value is one of the sort keys the API understands. */
export function isMenuSort(value: unknown): value is MenuSortKey {
  return MENU_SORTS.some((sort) => sort.key === value)
}

export const MENU_LOCATIONS = [
  "Dhanmondi",
  "Gulshan",
  "Banani",
  "Uttara",
  "Mirpur",
  "Motijheel",
] as const

export function isMenuCategory(value: unknown): value is MenuCategorySlug {
  return MENU_CATEGORIES.some((category) => category.slug === value)
}

export function isMenuItemStatus(value: unknown): value is MenuItemStatus {
  return MENU_ITEM_STATUSES.includes(value as MenuItemStatus)
}

export const MENU_ITEM_STATUS_META: Record<
  MenuItemStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending review",
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  approved: {
    label: "Approved",
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400",
  },
}

export function menuItemStatus(
  item: Pick<MenuItem, "status" | "isActive">
): MenuItemStatus {
  return item.status ?? (item.isActive === false ? "rejected" : "approved")
}

export function getMenuCategory(slug: MenuCategorySlug): MenuCategory {
  return (
    MENU_CATEGORIES.find((category) => category.slug === slug) ??
    MENU_CATEGORIES[0]
  )
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
})

export function formatMenuPrice(price: number): string {
  return `৳${priceFormatter.format(price)}`
}
