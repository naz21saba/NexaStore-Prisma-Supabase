import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  const port = Number(process.env.PORT) || 3000;

  // Render requires the public HTTP server to bind to 0.0.0.0.
  await app.listen(port, "0.0.0.0");

  console.log(
    `NexaStore API running on http://0.0.0.0:${port}`,
  );
  console.log(
    "Database: Supabase PostgreSQL through Prisma ORM",
  );
}

bootstrap();
