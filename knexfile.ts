import type { Knex } from "knex";
import * as dotenv from "dotenv";

dotenv.config();

const config: { [key: string]: Knex.Config } = {
  development: {
    client: "pg",
    connection: {
      host: process.env.PG_HOST || "localhost",
      port: parseInt(process.env.PG_PORT || "5432"),
      user: process.env.PG_USER || "postgres",
      password: process.env.PG_PASSWORD || "8858",
      database: process.env.PG_DATABASE || "protocore",
    },
    migrations: {
      directory: "./server/migrations",
      extension: "ts",
      tableName: "knex_migrations",
    },
    seeds: {
      directory: "./server/seeds",
      extension: "ts",
    },
  },

  production: {
    client: "pg",
    connection: {
      host: process.env.PG_HOST,
      port: parseInt(process.env.PG_PORT || "5432"),
      user: process.env.PG_USER,
      password: process.env.PG_PASSWORD,
      database: process.env.PG_DATABASE,
      ssl: { rejectUnauthorized: false },
    },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      directory: "./server/migrations",
      extension: "ts",
      tableName: "knex_migrations",
    },
  },
};

export default config;
