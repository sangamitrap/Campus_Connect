import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(): Promise<typeof mongoose> {
  if (!env.mongodbUri) {
    throw new Error(
      'MONGODB_URI is missing. Please configure server/.env with your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(env.mongodbUri, {
    dbName: 'campusconnect',
  });

  console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
