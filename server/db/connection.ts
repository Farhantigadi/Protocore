import knex, { Knex } from "knex";
import { config } from "../config";
import { logger } from "../utils/logger";

let db: Knex | null = null;

export async function getDatabase(): Promise<Knex> {
  if (db) {
    return db;
  }

  try {
    db = knex({
      client: "pg",
      connection: {
        host: config.database.host,
        port: config.database.port,
        user: config.database.user,
        password: config.database.password,
        database: config.database.database,
      },
      pool: {
        min: 2,
        max: 10,
      },
    });

    // Test the connection
    await db.raw("SELECT 1");
    logger.info("Database connection established successfully");

    return db;
  } catch (error) {
    logger.error("Failed to connect to database:", error);
    throw error;
  }
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.destroy();
    db = null;
    logger.info("Database connection closed");
  }
}

export { db };
