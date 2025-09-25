import { MongoClient, Db } from 'mongodb'

declare global {
  var _mongoClient: MongoClient | undefined
  var _mongoDB: Db | undefined
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const DATABASE_NAME = process.env.MONGODB_DATABASE || 'dashboard_cache'

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

let client: MongoClient
let db: Db

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClient) {
    global._mongoClient = new MongoClient(MONGODB_URI)
  }
  client = global._mongoClient

  if (!global._mongoDB) {
    global._mongoDB = client.db(DATABASE_NAME)
  }
  db = global._mongoDB
} else {
  client = new MongoClient(MONGODB_URI)
  db = client.db(DATABASE_NAME)
}

export { client as mongoClient, db as mongoDB }

// Helper para conectar se necessário
export async function connectMongoDB() {
  try {
    // Tenta fazer ping para verificar se está conectado
    await client.db('admin').command({ ping: 1 })
    return db
  } catch (error) {
    // Se falhar, tenta conectar
    try {
      await client.connect()
      return db
    } catch (connectError) {
      console.error('Erro ao conectar MongoDB:', connectError)
      throw connectError
    }
  }
}

// Helper para desconectar
export async function disconnectMongoDB() {
  if (process.env.NODE_ENV !== 'development') {
    await client.close()
  }
}