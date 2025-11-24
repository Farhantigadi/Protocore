import { Request, Response } from "express";
import { ResponseFormatter } from "../utils/responseFormatter";
import { config } from "../config";
import { db } from "../db";
import { sql } from "drizzle-orm";

/**
 * Health check controller
 * Returns system status and environment information
 */
export class HealthController {
  /**
   * GET /api/v1/health
   * Basic health check endpoint with database ping
   */
  static async checkHealth(req: Request, res: Response): Promise<Response> {
    let dbConnected = false;
    
    try {
      await db.execute(sql`SELECT 1`);
      dbConnected = true;
    } catch (error) {
      // Database not connected, but don't fail the health check
      dbConnected = false;
    }

    return ResponseFormatter.success(res, {
      ok: true,
      env: config.nodeEnv,
      timestamp: new Date().toISOString(),
      service: "ProctoCore API",
      version: "1.0.0",
      database: dbConnected ? "connected" : "disconnected",
    });
  }

  /**
   * GET /api/v1/health/detailed
   * Detailed health check including database connectivity
   */
  static async checkDetailedHealth(req: Request, res: Response): Promise<Response> {
    let dbStatus = "unknown";
    let dbError = null;

    try {
      await db.execute(sql`SELECT 1`);
      dbStatus = "connected";
    } catch (error) {
      dbStatus = "disconnected";
      dbError = error instanceof Error ? error.message : "Unknown error";
    }

    return ResponseFormatter.success(res, {
      ok: dbStatus === "connected",
      env: config.nodeEnv,
      timestamp: new Date().toISOString(),
      service: "ProctoCore API",
      version: "1.0.0",
      database: {
        status: dbStatus,
        error: dbError,
      },
    });
  }
}
