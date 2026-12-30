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

function getMongoUri(): string {
  let uri = (process.env.MONGODB_URI || '').trim();

  if (uri.includes('<username>') || uri.includes('<password>')) {
    const username = (process.env.MONGODB_USERNAME || '').trim();
    const password = process.env.MONGODB_PASSWORD || '';
    if (
      !username ||
      !password ||
      username === 'YOUR_MONGODB_USERNAME' ||
      password === 'YOUR_MONGODB_PASSWORD'
    ) {
      return '';
    }

    uri = uri
      .replace('<username>', encodeURIComponent(username))
      .replace('<password>', encodeURIComponent(password));
  }

  if (
    !uri ||
    uri.includes('<username>') ||
    uri.includes('<password>') ||
    uri.includes('YOUR_MONGODB_URI') ||
    uri.includes('cluster0.example.mongodb.net')
  ) {
    return '';
  }

  return uri;
}

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseConfigError';
  }
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = getMongoUri();
  if (!uri) {
    throw new DatabaseConfigError(
      'MongoDB is not configured. Set MONGODB_URI, MONGODB_USERNAME, and MONGODB_PASSWORD to valid MongoDB Atlas values.'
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
