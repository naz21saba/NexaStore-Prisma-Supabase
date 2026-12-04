const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { execSync } = require("child_process");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

async function main() {
  console.log("\nNexaStore Supabase + Prisma setup");
  console.log("--------------------------------");
  console.log("Paste the PostgreSQL connection strings from your Supabase project.");
  console.log("Do NOT paste an anon key or service_role key here.\n");

  const databaseUrl = await ask(
    "DATABASE_URL (Transaction Pooler, usually port 6543): "
  );

  const directUrl = await ask(
    "DIRECT_URL (Session Pooler, usually port 5432): "
  );

  if (!databaseUrl || !directUrl) {
    console.log("\nBoth URLs are required. No .env file was written.");
    rl.close();
    process.exit(1);
  }

  const envText =
`DATABASE_URL="${databaseUrl}"
DIRECT_URL="${directUrl}"
PORT=3000
`;

  const envPath = path.join(process.cwd(), ".env");
  fs.writeFileSync(envPath, envText);

  console.log("\n.env created successfully.");
  console.log("Generating Prisma Client...\n");

  execSync("npx prisma generate", {
    stdio: "inherit",
  });

  console.log("\nSetup complete.");
  console.log("Next command: npm run db:check\n");

  rl.close();
}

main().catch((error) => {
  console.error(error);
  rl.close();
  process.exit(1);
});
