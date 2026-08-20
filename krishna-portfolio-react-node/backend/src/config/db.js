import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.set("strictQuery", true);

export async function connectDB(uri = env.mongoUri) {
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error(
      "Set MONGODB_URI in backend/.env (local mongod or a MongoDB Atlas URI),\n" +
        "or run `npm run dev:memory` to start with an in-memory database."
    );
    throw error;
  }
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
