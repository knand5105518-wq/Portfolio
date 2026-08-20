/**
 * Starts the API against an in-memory MongoDB so the dashboard runs with no
 * database installed. Data is discarded when the process exits — use a real
 * MONGODB_URI for anything you want to keep.
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDB, disconnectDB } from "../config/db.js";
import { createApp } from "../app.js";
import { seedDatabase } from "../seed.js";
import { env } from "../config/env.js";

const mongo = await MongoMemoryServer.create();
console.log(`In-memory MongoDB started at ${mongo.getUri()}`);

await connectDB(mongo.getUri());
await seedDatabase();

const server = createApp().listen(env.port, () => {
  console.log(`API      http://localhost:${env.port}/api`);
  console.log(`Login    ${env.seedAdminEmail} / ${env.seedAdminPassword}`);
  console.log("Storage  in-memory (data is lost on exit)");
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close(async () => {
      await disconnectDB();
      await mongo.stop();
      process.exit(0);
    });
  });
}
