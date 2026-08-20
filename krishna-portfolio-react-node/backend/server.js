import { createApp } from "./src/app.js";
import { connectDB, disconnectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";

async function start() {
  await connectDB();

  const app = createApp();
 const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(`API      http://localhost:${env.port}/api`);
    console.log(`Uploads  http://localhost:${env.port}/uploads`);
    console.log(`Env      ${env.nodeEnv}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received — shutting down.`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => shutdown(signal));
  }
}

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
