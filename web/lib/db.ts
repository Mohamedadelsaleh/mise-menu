import { MongoClient, type Db } from 'mongodb'

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || 'mise'

let cached: { client: MongoClient; db: Db } | null = null

export async function getDb(): Promise<Db> {
  if (!uri) throw new Error('MONGODB_URI is not set. Add it to .env.local or the project environment.')
  if (!cached) {
    const client = new MongoClient(uri, { maxPoolSize: 5 })
    await client.connect()
    cached = { client, db: client.db(dbName) }
  }
  return cached.db
}

export function dbNameInUse() {
  return dbName
}
