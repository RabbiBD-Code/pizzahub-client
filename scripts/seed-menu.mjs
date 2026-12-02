import fs from "node:fs"
import path from "node:path"
import { MongoClient } from "mongodb"

const COLLECTION = "menuItems"
const DATABASE = "pizzahubdb"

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

const menuItems = [
  {
    name: "Margherita Classica",
    slug: "margherita-classica",
    description:
      "Blistered wood-fired crust, San Marzano tomato, fresh mozzarella and hand-torn basil.",
    price: 549,
    category: "classic",
    image: "/images/menu/margherita-classica.jpg",
    rating: 4.9,
    reviewCount: 328,
    prepTimeMinutes: 18,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Garden Veggie Supreme",
    slug: "garden-veggie-supreme",
    description:
      "Roasted peppers, red onion, olives, mushrooms and spinach over a bright tomato base.",
    price: 749,
    category: "vegetarian",
    image: "/images/menu/garden-veggie-supreme.jpg",
    rating: 4.8,
    reviewCount: 214,
    prepTimeMinutes: 22,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Meat Lovers Feast",
    slug: "meat-lovers-feast",
    description:
      "Pepperoni, spiced sausage, crispy bacon and smoked ham on a three-cheese blend.",
    price: 999,
    category: "meat-lovers",
    image: "/images/menu/meat-lovers-feast.jpg",
    rating: 4.9,
    reviewCount: 412,
    prepTimeMinutes: 25,
    isVegetarian: false,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Truffle Mushroom",
    slug: "truffle-mushroom",
    description:
      "Creamy bechamel, wild mushrooms, shaved black truffle, arugula and aged parmesan.",
    price: 1199,
    category: "specialty",
    image: "/images/menu/truffle-mushroom.jpg",
    rating: 4.8,
    reviewCount: 187,
    prepTimeMinutes: 24,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Garlic Parmesan Knots",
    slug: "garlic-parmesan-knots",
    description:
      "Oven-warm dough knots brushed with garlic butter, parmesan and parsley. Marinara on the side.",
    price: 299,
    category: "sides",
    image: "/images/menu/garlic-parmesan-knots.jpg",
    rating: 4.7,
    reviewCount: 156,
    prepTimeMinutes: 12,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Chocolate Lava Cake",
    slug: "chocolate-lava-cake",
    description:
      "A warm dark-chocolate cake with a molten centre, vanilla ice cream and fresh berries.",
    price: 349,
    category: "beverages-desserts",
    image: "/images/menu/chocolate-lava-cake.jpg",
    rating: 4.9,
    reviewCount: 203,
    prepTimeMinutes: 10,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: true,
  },
  {
    name: "Hot Honey Pepperoni",
    slug: "hot-honey-pepperoni",
    description:
      "Crispy pepperoni cups, chilli flakes and a hot honey drizzle over bubbling mozzarella.",
    price: 899,
    category: "meat-lovers",
    image: "/images/menu/hot-honey-pepperoni.jpg",
    rating: 4.7,
    reviewCount: 98,
    prepTimeMinutes: 20,
    isVegetarian: false,
    isSpicy: true,
    isFeatured: false,
  },
  {
    name: "Spicy Arrabbiata",
    slug: "spicy-arrabbiata",
    description:
      "Fiery tomato sauce, chilli, garlic, roasted peppers and mozzarella with a basil finish.",
    price: 699,
    category: "vegetarian",
    image: "/images/menu/spicy-arrabbiata.jpg",
    rating: 4.6,
    reviewCount: 74,
    prepTimeMinutes: 20,
    isVegetarian: true,
    isSpicy: true,
    isFeatured: false,
  },
  {
    name: "Four Cheese Bianca",
    slug: "four-cheese-bianca",
    description:
      "Mozzarella, gorgonzola, fontina and parmesan melted over a garlicky white base.",
    price: 849,
    category: "classic",
    image: "/images/menu/four-cheese-bianca.jpg",
    rating: 4.8,
    reviewCount: 142,
    prepTimeMinutes: 21,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: false,
  },
  {
    name: "Crispy Seasoned Fries",
    slug: "crispy-seasoned-fries",
    description:
      "Golden skin-on fries tossed in smoked paprika and sea salt. Perfect for sharing.",
    price: 249,
    category: "sides",
    image: "/images/menu/crispy-seasoned-fries.jpg",
    rating: 4.5,
    reviewCount: 88,
    prepTimeMinutes: 10,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: false,
  },
  {
    name: "Berry Lemonade",
    slug: "berry-lemonade",
    description:
      "Freshly squeezed lemonade shaken with raspberries, blackberries and mint over ice.",
    price: 199,
    category: "beverages-desserts",
    image: "/images/menu/berry-lemonade.jpg",
    rating: 4.6,
    reviewCount: 64,
    prepTimeMinutes: 5,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: false,
  },
  {
    name: "Pesto Chicken",
    slug: "pesto-chicken",
    description:
      "Grilled chicken, basil pesto, sun-dried tomato, mozzarella and rocket on a crisp base.",
    price: 969,
    category: "specialty",
    image: "/images/menu/pesto-chicken.jpg",
    rating: 4.7,
    reviewCount: 121,
    prepTimeMinutes: 23,
    isVegetarian: false,
    isSpicy: false,
    isFeatured: false,
  },
  {
    name: "Ghost Chilli Pepperoni",
    slug: "ghost-chilli-pepperoni",
    description:
      "A daredevil pie with ghost chilli oil, pepperoni and smoked mozzarella. Awaiting approval.",
    price: 949,
    category: "meat-lovers",
    image: "/images/menu/hot-honey-pepperoni.jpg",
    rating: 4.4,
    reviewCount: 12,
    prepTimeMinutes: 22,
    isVegetarian: false,
    isSpicy: true,
    isFeatured: false,
    isApproved: false,
  },
  {
    name: "Winter Spiced Cider",
    slug: "winter-spiced-cider",
    description:
      "Seasonal spiced apple cider. Currently paused until the next winter menu.",
    price: 249,
    category: "beverages-desserts",
    image: "/images/menu/berry-lemonade.jpg",
    rating: 4.3,
    reviewCount: 9,
    prepTimeMinutes: 5,
    isVegetarian: true,
    isSpicy: false,
    isFeatured: false,
    isActive: false,
  },
]

async function seed() {
  loadEnvFile()

  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to .env before seeding.")
  }

  const client = new MongoClient(uri)

  try {
    await client.connect()
    const collection = client.db(DATABASE).collection(COLLECTION)
    const now = new Date()

    await collection.createIndex({ slug: 1 }, { unique: true })
    await collection.createIndex({
      isApproved: 1,
      isActive: 1,
      isFeatured: -1,
      rating: -1,
    })

    const operations = menuItems.map((item, index) => {
      const createdAt = new Date(Date.UTC(2026, 10, 24 + index, 9, 0, 0))

      return {
        updateOne: {
          filter: { slug: item.slug },
          update: {
            $set: {
              ...item,
              isApproved: item.isApproved ?? true,
              isActive: item.isActive ?? true,
              createdAt,
              updatedAt: now,
            },
          },
          upsert: true,
        },
      }
    })

    const result = await collection.bulkWrite(operations)
    const visible = await collection.countDocuments({
      isApproved: true,
      isActive: true,
    })

    console.log(
      `Seeded ${menuItems.length} menu items (${result.upsertedCount} inserted, ${result.modifiedCount} updated).`
    )
    console.log(`${visible} approved and active items are now live.`)
  } finally {
    await client.close()
  }
}

seed().catch((error) => {
  console.error(
    "Menu seed failed:",
    error instanceof Error ? error.message : error
  )
  process.exitCode = 1
})
