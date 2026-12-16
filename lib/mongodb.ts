import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  __careerNestMongoose?: MongooseCache;
};

const cached: MongooseCache = (globalWithMongoose.__careerNestMongoose ??= {
  conn: null,
  promise: null,
});

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseConfigError';
  }
}

export function isMongoConfigured(): boolean {
  const uri = (process.env.MONGODB_URI || '').trim();
  return Boolean(uri) && !uri.includes('<username>') && !uri.includes('YOUR_MONGODB_URI');
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri || uri.includes('<username>') || uri.includes('YOUR_MONGODB_URI')) {
    throw new DatabaseConfigError(
      'MONGODB_URI is not configured. Add your MongoDB Atlas connection string to environment variables.'
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
