#!/usr/bin/env tsx
import knex from "knex";
import knexConfig from "../../knexfile";
import { logger } from "../utils/logger";

const config = knexConfig.development;

async function runMigrations() {
  const db = knex(config);

  try {
    logger.info("Running database migrations...");
    await db.migrate.latest();
    logger.info("✓ Migrations completed successfully");

    const [batch, migrations] = await db.migrate.list();
    logger.info(`Current migration batch: ${batch}`);
    logger.info(`Applied migrations: ${migrations[0].length}`);
    logger.info(`Pending migrations: ${migrations[1].length}`);
  } catch (error) {
    logger.error("Migration failed:", error);
    process.exit(1);
  } finally {
    await db.destroy();
  }
}

runMigrations();
