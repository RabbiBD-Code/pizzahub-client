import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI as string)
const db = client.db("pizzahubdb")

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        input: true,
        defaultValue: "customer",
      },
      // Server-controlled: never accepted from sign-up or profile payloads.
      isBlocked: {
        type: "boolean",
        input: false,
        defaultValue: false,
      },
      subscriptionPlan: {
        type: "string",
        input: false,
        defaultValue: "free",
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Never allow self-service admin accounts, and pin server-only fields.
        before: async (user) => {
          const role = (user as { role?: unknown }).role
          const safeRole = role === "vendor" ? "vendor" : "customer"

          return {
            data: {
              ...user,
              role: safeRole,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          }
        },
      },
    },
  },
})
