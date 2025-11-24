import { storage } from "../storage";
import { User, InsertUser } from "@shared/schema";
import { logger } from "../utils/logger";

/**
 * User Repository
 * Data access layer for user operations
 * 
 * TODO: Implement database-backed repository when ready
 * Currently uses in-memory storage
 */
export class UserRepository {
  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<User | undefined> {
    logger.debug("Finding user by ID", { id });
    return await storage.getUser(id);
  }

  /**
   * Find user by username
   */
  static async findByUsername(username: string): Promise<User | undefined> {
    logger.debug("Finding user by username", { username });
    return await storage.getUserByUsername(username);
  }

  /**
   * Find all users in an organization
   */
  static async findByOrganization(orgId: string): Promise<User[]> {
    logger.debug("Finding users by organization", { orgId });
    return await storage.getUsersByOrganization(orgId);
  }

  /**
   * Create a new user
   */
  static async create(userData: InsertUser): Promise<User> {
    logger.debug("Creating user", { username: userData.username });
    return await storage.createUser(userData);
  }

  /**
   * Update user
   */
  static async update(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    logger.debug("Updating user", { id });
    return await storage.updateUser(id, userData);
  }

  /**
   * Check if username exists
   */
  static async usernameExists(username: string): Promise<boolean> {
    const user = await storage.getUserByUsername(username);
    return !!user;
  }
}
