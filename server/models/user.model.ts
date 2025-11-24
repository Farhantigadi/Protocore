/**
 * User Model
 * 
 * Lightweight schema description and business logic
 * Actual schema is defined in shared/schema.ts using Drizzle ORM
 * 
 * This file contains model-specific business logic and validations
 */

import { User } from "@shared/schema";

export class UserModel {
  /**
   * Check if user has a specific role
   */
  static hasRole(user: User, role: string): boolean {
    return user.role === role;
  }

  /**
   * Check if user belongs to organization
   */
  static belongsToOrganization(user: User, orgId: string): boolean {
    return user.orgId === orgId;
  }

  /**
   * Check if user is active
   */
  static isActive(user: User): boolean {
    return user.isActive;
  }

  /**
   * Get user display name
   */
  static getDisplayName(user: User): string {
    return user.username;
  }

  /**
   * Check if user can access resource in organization
   */
  static canAccessOrganization(user: User, targetOrgId: string): boolean {
    // Super admins can access any organization
    if (user.role === "super_admin") {
      return true;
    }

    // Other users can only access their own organization
    return user.orgId === targetOrgId;
  }

  /**
   * Sanitize user object (remove sensitive data)
   */
  static sanitize(user: User): Omit<User, "password"> {
    const { password, ...sanitized } = user;
    return sanitized;
  }
}
