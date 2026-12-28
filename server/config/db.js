import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;
let connectionMode = 'disconnected';

export function getConnectionMode() {
  return connectionMode;
}

export async function connectDB() {
  const configuredUri = process.env.MONGODB_URI;

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 5000,
      });
      connectionMode = 'external';
      console.log(`Connected to MongoDB (external): ${mongoose.connection.host}/${mongoose.connection.name}`);
      return { mode: connectionMode };
    } catch (err) {
      console.warn(
        `Could not reach MONGODB_URI (${err.message}). Falling back to embedded MongoDB via mongodb-memory-server...`
      );
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'bankura_stays' },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  connectionMode = 'embedded';
  console.log(`Connected to MongoDB (embedded MongoMemoryServer): ${memUri}`);
  return { mode: connectionMode };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionMode = 'disconnected';
}
