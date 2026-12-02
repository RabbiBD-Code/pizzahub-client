import fs from "node:fs"
import path from "node:path"
import { MongoClient } from "mongodb"

/**
 * Idempotent demo-data backfill for the role dashboards.
 *
 * - Normalizes Better Auth user fields (role / isBlocked / subscriptionPlan).
 * - Promotes the "Admin" account when no administrator exists.
 * - Attaches vendors, locations and review status to the seeded menu items.
 * - Creates demo orders for customers so the dashboards have real Mongo data.
 * - Adds the indexes the dashboard queries rely on.
 *
 * Re-running is safe: user/menu updates are deterministic and orders are
 * upserted by a `seedKey`. Premium plans written here are demo data set
 * directly in MongoDB, not a simulated payment.
 */

const DATABASE = "pizzahubdb"
const MENU_COLLECTION = "menuItems"
const USER_COLLECTION = "user"
const ORDERS_COLLECTION = "orders"

const VENDOR_ASSIGNMENTS = {
  "Ray Patton": [
    "Margherita Classica",
    "Meat Lovers Feast",
    "Truffle Mushroom",
    "Hot Honey Pepperoni",
    "Garlic Parmesan Knots",
    "Chocolate Lava Cake",
    "Ghost Chilli Pepperoni",
  ],
  "May Petty": [
    "Garden Veggie Supreme",
    "Four Cheese Bianca",
    "Berry Lemonade",
  ],
  "Summer Lowery": [
    "Pesto Chicken",
    "Spicy Arrabbiata",
    "Crispy Seasoned Fries",
    "Winter Spiced Cider",
  ],
}

const VENDOR_LOCATIONS = {
  "Ray Patton": "Dhanmondi, Dhaka",
  "May Petty": "Gulshan, Dhaka",
  "Summer Lowery": "Banani, Dhaka",
}

// Demo data only. This mirrors an admin-confirmed upgrade; it is not a payment.
const PREMIUM_VENDORS = new Set(["Ray Patton"])

const DELIVERY_ADDRESSES = [
  "House 14, Road 7, Dhanmondi, Dhaka",
  "Flat 4B, Gulshan Avenue, Dhaka",
  "12 Lake View Road, Banani, Dhaka",
  "Apartment 9C, Uttara Sector 7, Dhaka",
  "68 Green Road, Mohammadpur, Dhaka",
]

const ORDER_STATUS_PATTERN = ["pending", "accepted", "rejected", "cancelled"]

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env")

  if (!fs.existsSync(envPath)) return

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith("#")) continue

    const separator = trimmed.indexOf("=")
    if (separator === -1) continue

    const key = trimmed.slice(0, separator).trim()
    const value = trimmed
      .slice(separator + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "")

    if (key && process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

function normalizeRole(role) {
  return role === "vendor" || role === "admin" ? role : "customer"
}

function statusForItem(item) {
  // An inactive item that was never approved is a rejection; an approved but
  // inactive item is simply unpublished and keeps its approval.
  if (item.isApproved === false && item.isActive === false) return "rejected"
  if (item.isApproved === true) return "approved"
  return "pending"
}

function addDays(date, days) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

async function run() {
  loadEnvFile()

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured. Add it to .env first.")
  }

  const client = new MongoClient(process.env.MONGODB_URI)
  await client.connect()
  const db = client.db(DATABASE)

  const users = db.collection(USER_COLLECTION)
  const menu = db.collection(MENU_COLLECTION)
  const orders = db.collection(ORDERS_COLLECTION)

  /* ------------------------------- users -------------------------------- */

  const allUsers = await users.find({}).toArray()
  const userUpdates = []

  for (const user of allUsers) {
    const role = normalizeRole(user.role)
    const set = {}

    if (user.role !== role) set.role = role
    if (user.isBlocked === undefined) set.isBlocked = false
    if (user.subscriptionPlan !== "free" && user.subscriptionPlan !== "premium") {
      set.subscriptionPlan = "free"
    }

    if (Object.keys(set).length > 0) {
      userUpdates.push(
        users.updateOne({ _id: user._id }, { $set: { ...set, updatedAt: new Date() } })
      )
    }
  }

  await Promise.all(userUpdates)

  const adminCount = await users.countDocuments({ role: "admin" })

  if (adminCount === 0) {
    const candidate =
      allUsers.find((user) => /^admin$/i.test(user.name ?? "")) ??
      allUsers.find((user) => /^admin@/i.test(user.email ?? ""))

    if (candidate) {
      await users.updateOne(
        { _id: candidate._id },
        { $set: { role: "admin", updatedAt: new Date() } }
      )
      console.log(`Promoted "${candidate.name}" to admin.`)
    } else {
      console.warn(
        "No administrator found and no user named Admin. Create one before using /admin."
      )
    }
  } else {
    console.log(`Admin accounts present: ${adminCount}.`)
  }

  const vendors = await users
    .find({ role: "vendor" })
    .project({ name: 1, email: 1 })
    .toArray()

  if (vendors.length === 0) {
    throw new Error(
      "No vendor accounts found. Sign up a vendor before seeding the dashboard."
    )
  }

  const vendorsByName = new Map(vendors.map((vendor) => [vendor.name, vendor]))

  for (const vendor of vendors) {
    const plan = PREMIUM_VENDORS.has(vendor.name) ? "premium" : "free"
    await users.updateOne(
      { _id: vendor._id },
      { $set: { subscriptionPlan: plan, updatedAt: new Date() } }
    )
  }

  /* ------------------------------- menu --------------------------------- */

  const items = await menu.find({}).toArray()
  const fallbackVendor = vendors[0]

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    const assignmentEntry = Object.entries(VENDOR_ASSIGNMENTS).find(([, names]) =>
      names.includes(item.name)
    )

    const assignedName = assignmentEntry?.[0]
    const vendor =
      (assignedName && vendorsByName.get(assignedName)) ?? fallbackVendor

    const location =
      VENDOR_LOCATIONS[vendor.name] ?? VENDOR_LOCATIONS[fallbackVendor.name]

    const status = statusForItem(item)

    await menu.updateOne(
      { _id: item._id },
      {
        $set: {
          vendorId: vendor._id.toString(),
          vendorName: vendor.name,
          location: item.location || location,
          status,
          isApproved: status === "approved",
          updatedAt: new Date(),
        },
      }
    )
  }

  const activeItems = await menu
    .find({ isApproved: true, isActive: true })
    .project({ name: 1, price: 1, image: 1, vendorId: 1, vendorName: 1 })
    .sort({ name: 1 })
    .toArray()

  /* ------------------------------- orders -------------------------------- */

  const customers = await users
    .find({ role: "customer" })
    .project({ name: 1, email: 1 })
    .sort({ createdAt: 1 })
    .limit(4)
    .toArray()

  if (activeItems.length === 0 || customers.length === 0) {
    console.warn("Skipping order seeding (no active items or no customers).")
  } else {
    const now = new Date()
    let created = 0
    let updated = 0

    for (let customerIndex = 0; customerIndex < customers.length; customerIndex += 1) {
      const customer = customers[customerIndex]
      const orderCount = customerIndex === 3 ? 2 : 4

      for (let orderIndex = 0; orderIndex < orderCount; orderIndex += 1) {
        const item = activeItems[(customerIndex * 3 + orderIndex) % activeItems.length]
        const status = ORDER_STATUS_PATTERN[orderIndex % ORDER_STATUS_PATTERN.length]
        const quantity = orderIndex % 2 === 0 ? 1 : 2
        const createdAt = addDays(now, -(customerIndex * 3 + orderIndex + 1))
        const seedKey = `seed:v1:${customer._id.toString()}:${orderIndex}`

        const result = await orders.updateOne(
          { seedKey },
          {
            $setOnInsert: {
              seedKey,
              customerId: customer._id.toString(),
              customerName: customer.name || "Customer",
              itemId: item._id.toString(),
              itemName: item.name,
              itemImage: item.image || "/images/hero-pizza.jpg",
              vendorId: item.vendorId,
              vendorName: item.vendorName,
              quantity,
              total: (item.price ?? 0) * quantity,
              status,
              deliveryAddress:
                DELIVERY_ADDRESSES[customerIndex % DELIVERY_ADDRESSES.length],
              deliveryDate: addDays(now, 2 + orderIndex),
              createdAt,
              updatedAt: createdAt,
            },
          },
          { upsert: true }
        )

        if (result.upsertedCount > 0) created += 1
        else updated += 1
      }
    }

    console.log(`Orders seeded: ${created} created, ${updated} already present.`)
  }

  /* ------------------------------- indexes ------------------------------- */

  await Promise.all([
    users.createIndex({ role: 1 }, { name: "user_role" }),
    users.createIndex({ isBlocked: 1 }, { name: "user_blocked" }),
    menu.createIndex({ vendorId: 1, status: 1 }, { name: "menu_vendor_status" }),
    menu.createIndex(
      { isApproved: 1, isActive: 1 },
      { name: "menu_public" }
    ),
    orders.createIndex(
      { customerId: 1, createdAt: -1 },
      { name: "orders_customer_created" }
    ),
    orders.createIndex(
      { vendorId: 1, createdAt: -1 },
      { name: "orders_vendor_created" }
    ),
    orders.createIndex({ status: 1 }, { name: "orders_status" }),
    orders.createIndex(
      { seedKey: 1 },
      {
        name: "orders_seed_key",
        unique: true,
        partialFilterExpression: { seedKey: { $type: "string" } },
      }
    ),
  ])

  const [userTotal, vendorTotal, adminTotal, menuTotal, orderTotal] =
    await Promise.all([
      users.countDocuments({}),
      users.countDocuments({ role: "vendor" }),
      users.countDocuments({ role: "admin" }),
      menu.countDocuments({}),
      orders.countDocuments({}),
    ])

  console.log("Dashboard seed complete:")
  console.log({
    users: userTotal,
    vendors: vendorTotal,
    admins: adminTotal,
    menuItems: menuTotal,
    orders: orderTotal,
  })

  await client.close()
}

run().catch(async (error) => {
  console.error("Dashboard seed failed:", error)
  process.exitCode = 1
})
