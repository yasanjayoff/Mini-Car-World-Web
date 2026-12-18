import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let memoryServer: MongoMemoryServer | null = null;

/**
 * Connects Mongoose to the configured MongoDB URI, or boots an in-memory
 * MongoDB server in non-production when USE_IN_MEMORY_DB=true.
 */
export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  let uri = env.MONGODB_URI;

  if (env.USE_IN_MEMORY_DB && env.NODE_ENV !== 'production') {
    const { MongoMemoryServer: MemServer } = await import('mongodb-memory-server');
    memoryServer = await MemServer.create();
    uri = memoryServer.getUri();
    console.info('[DB] Started in-memory MongoDB for local development.');
  } else {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
      console.info('[DB] Connected to MongoDB.');
      return;
    } catch (error) {
      if (env.NODE_ENV === 'production') {
        throw error;
      }

      const { MongoMemoryServer: MemServer } = await import('mongodb-memory-server');
      memoryServer = await MemServer.create();
      uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.warn('[DB] Atlas/local MongoDB unavailable; started in-memory MongoDB for development.');
      return;
    }
  }

  await mongoose.connect(uri);
  console.info('[DB] Connected to MongoDB.');
}

/**
 * Cleanly closes Mongoose and stops any active in-memory MongoDB server.
 */
export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function getDbHealth(): { status: 'connected' | 'disconnected'; mode: string } {
  return {
    status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mode: memoryServer ? 'in-memory' : 'external',
  };
}
