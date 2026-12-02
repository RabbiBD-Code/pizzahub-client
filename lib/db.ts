import { MongoClient, type Db } from "mongodb"

const DATABASE_NAME = "pizzahubdb"

type MongoGlobal = typeof globalThis & {
  __pizzahubMongoClient?: MongoClient
  __pizzahubMongoClientPromise?: Promise<MongoClient>
}

const globalForMongo = globalThis as MongoGlobal

function getMongoClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error("MONGODB_URI is not configured")
  }

  if (!globalForMongo.__pizzahubMongoClientPromise) {
    const client = new MongoClient(uri)

    globalForMongo.__pizzahubMongoClient = client
    globalForMongo.__pizzahubMongoClientPromise = client
      .connect()
      .catch((error: unknown) => {
        // Let the next request retry instead of caching a rejected connection.
        globalForMongo.__pizzahubMongoClientPromise = undefined
        globalForMongo.__pizzahubMongoClient = undefined
        void client.close().catch(() => undefined)
        throw error
      })
  }

  return globalForMongo.__pizzahubMongoClientPromise
}

/** Returns the shared PizzaHub database handle, reusing the client across HMR reloads. */
export async function getDb(): Promise<Db> {
  const client = await getMongoClientPromise()
  return client.db(DATABASE_NAME)
}
