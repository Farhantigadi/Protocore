import bcrypt from "bcrypt";
import { storage } from "../storage";
import { InsertUser, User } from "@shared/schema";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../middlewares/auth.middleware";
import { logger } from "../utils/logger";

/**
 * Authentication service
 * Handles user authentication business logic
 * TODO: Implement complete authentication flow
 */
export class AuthService {
  private static readonly SALT_ROUNDS = 10;

  /**
   * Register a new user
   * TODO: Add validation, duplicate checks, and email verification
   */
  static async register(userData: InsertUser) {
    logger.info("Registering new user", { username: userData.username });

    // Check if user already exists
    const existingUser = await storage.getUserByUsername(userData.username);
    if (existingUser) {
      throw new Error("Username already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, this.SALT_ROUNDS);

    // Create user
    const user = await storage.createUser({
      ...userData,
      password: hashedPassword,
    });

    // Generate tokens
    const { password: _, ...userWithoutPassword } = user;
    const accessToken = generateAccessToken({
      userId: user.id,
      orgId: user.orgId,
      role: user.role,
      username: user.username,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      orgId: user.orgId,
      role: user.role,
      username: user.username,
    });

    logger.info("User registered successfully", { userId: user.id });

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Login user
   * TODO: Implement account lockout after failed attempts
   */
  static async login(username: string, password: string) {
    logger.info("Login attempt", { username });

    const user = await storage.getUserByUsername(username);
    if (!user) {
      throw new Error("Invalid username or password");
    }

    if (!user.isActive) {
      throw new Error("Account is disabled");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid username or password");
    }

    // Generate tokens
    const { password: _, ...userWithoutPassword } = user;
    const accessToken = generateAccessToken({
      userId: user.id,
      orgId: user.orgId,
      role: user.role,
      username: user.username,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      orgId: user.orgId,
      role: user.role,
      username: user.username,
    });

    logger.info("User logged in successfully", { userId: user.id });

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh access token
   * TODO: Implement refresh token rotation and blacklisting
   */
  static async refreshToken(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      // Generate new access token
      const accessToken = generateAccessToken({
        userId: payload.userId,
        orgId: payload.orgId,
        role: payload.role,
        username: payload.username,
      });

      logger.info("Token refreshed successfully", { userId: payload.userId });

      return {
        accessToken,
        refreshToken, // TODO: Implement refresh token rotation
      };
    } catch (error) {
      logger.error("Token refresh failed", error);
      throw new Error("Invalid refresh token");
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string): Promise<Omit<User, "password"> | null> {
    const user = await storage.getUser(userId);
    if (!user) {
      return null;
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
