import "dotenv/config";
import { Client } from "pg";

async function checkDatabase() {
  const connectionString =
    process.env.DIRECT_URL || process.env.DATABASE_URL;

  if (!connectionString) {
    console.error("DATABASE_URL / DIRECT_URL is missing.");
    console.error("Run: npm run setup:env");
    process.exit(1);
  }

  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();

    const result = await client.query(
      "SELECT current_database() AS database, NOW() AS connected_at"
    );

    console.log("Database connection successful.");
    console.log("Database:", result.rows[0].database);
    console.log("Connected at:", result.rows[0].connected_at);
  } catch (error: any) {
    console.error("Database connection failed.");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => undefined);
  }
}

checkDatabase();
