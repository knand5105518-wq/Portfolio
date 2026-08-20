import { connectDB, disconnectDB } from "../config/db.js";
import { seedDatabase } from "../seed.js";
import { env } from "../config/env.js";

await connectDB();
await seedDatabase();
console.log(`\nAdmin login: ${env.seedAdminEmail} / ${env.seedAdminPassword}`);
await disconnectDB();
process.exit(0);
