import "server-only";
import { MongoClient, type Db } from "mongodb";

declare global {
  // Survives hot reloads, so development does not open a new pool on every edit.
  var mongoClient: Promise<MongoClient> | undefined;
}

export const hasDatabase = () => Boolean(process.env.MONGODB_URI);

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  globalThis.mongoClient ??= new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
    .connect()
    .catch((error) => {
      globalThis.mongoClient = undefined;
      throw error;
    });
  return (await globalThis.mongoClient).db(process.env.MONGODB_DB || "portfolio");
}
