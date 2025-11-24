import * as dotenv from "dotenv";

dotenv.config();

interface Config {
  nodeEnv: string;
  port: number;
  database: {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
  };
  jwt: {
    secret: string;
    refreshSecret: string;
    accessExpiry: string;
    refreshExpiry: string;
  };
  youtube: {
    apiKey: string;
    clientId: string;
    clientSecret: string;
    redirectUri: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  cors: {
    origin: string;
  };
  logging: {
    level: string;
  };
}

export const config: Config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "5000", 10),
  database: {
    host: process.env.PG_HOST || "localhost",
    port: parseInt(process.env.PG_PORT || "5432", 10),
    user: process.env.PG_USER || "postgres",
    password: process.env.PG_PASSWORD || "8858",
    database: process.env.PG_DATABASE || "protocore",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "changeme_use_replit_secrets_in_prod",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "changeme_refresh_use_replit_secrets_in_prod",
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || "15m",
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || "7d",
  },
  youtube: {
    apiKey: process.env.YOUTUBE_API_KEY || "",
    clientId: process.env.YOUTUBE_CLIENT_ID || "",
    clientSecret: process.env.YOUTUBE_CLIENT_SECRET || "",
    redirectUri: process.env.YOUTUBE_REDIRECT_URI || "",
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5000",
  },
  logging: {
    level: process.env.LOG_LEVEL || "debug",
  },
};
