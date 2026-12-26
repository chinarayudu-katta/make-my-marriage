import dns from "node:dns";
import mongoose from "mongoose";

// Node 24 on Windows can report localhost as its DNS server even when the
// system resolver works. Atlas mongodb+srv URIs need SRV lookups, so use
// explicit resolvers before Mongoose asks Node to resolve the URI.
if (process.platform === "win32" && Number(process.versions.node.split(".")[0]) >= 24) {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalForMongoose.mongooseCache ??= {
  connection: null,
  promise: null,
});

export async function connectToDatabase(): Promise<typeof mongoose> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (cache.connection?.connection.readyState === mongoose.ConnectionStates.connected) {
    return cache.connection;
  }

  if (cache.connection) {
    cache.connection = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(mongoUri).catch((error: unknown) => {
      cache.promise = null;
      throw error;
    });
  }

  cache.connection = await cache.promise;
  return cache.connection;
}
