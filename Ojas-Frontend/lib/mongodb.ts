import mongoose, { type Mongoose } from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

const mongoUri = MONGODB_URI

type CachedMongoose = {
    conn: Mongoose | null
    promise: Promise<Mongoose> | null
}

declare global {
    var mongooseCache: CachedMongoose | undefined
}

const cached = globalThis.mongooseCache ?? { conn: null, promise: null }

if (!globalThis.mongooseCache) {
    globalThis.mongooseCache = cached
}

async function connectToDatabase() {
    if (cached.conn) {
        return cached.conn
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(mongoUri, {
            bufferCommands: false
        })
    }

    try {
        cached.conn = await cached.promise
    } catch (error) {
        cached.promise = null
        throw error
    }

    return cached.conn
}

export default connectToDatabase
