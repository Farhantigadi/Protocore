import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { ResponseFormatter } from "../utils/responseFormatter";
import { logger } from "../utils/logger";

export interface JwtPayload {
  userId: string;
  orgId: string;
  role: string;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * JWT Authentication Middleware (Skeleton)
 * TODO: Implement full JWT verification logic
 * - Verify access token from Authorization header
 * - Decode and attach user payload to req.user
 * - Handle token expiration and refresh logic
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    logger.warn("Authentication failed: No token provided");
    return ResponseFormatter.unauthorized(res, "Access token required");
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret) as JwtPayload;
    req.user = payload;
    next();
  } catch (error) {
    logger.warn("Authentication failed: Invalid token", { error });
    return ResponseFormatter.unauthorized(res, "Invalid or expired token");
  }
};

/**
 * Role-based authorization middleware
 * TODO: Implement role hierarchy and permission checks
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return ResponseFormatter.unauthorized(res, "Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(`Authorization failed: User ${req.user.userId} lacks required role`, {
        userRole: req.user.role,
        requiredRoles: allowedRoles,
      });
      return ResponseFormatter.forbidden(
        res,
        "You do not have permission to access this resource",
      );
    }

    next();
  };
};

/**
 * Generate JWT access token
 * TODO: Implement complete token generation with proper expiry
 */
export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry,
  });
};

/**
 * Generate JWT refresh token
 * TODO: Implement refresh token storage and rotation strategy
 */
export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiry,
  });
};

/**
 * Verify refresh token
 * TODO: Implement refresh token blacklist/whitelist
 */
export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
};
