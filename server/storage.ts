import {
  type User,
  type InsertUser,
  type Organization,
  type InsertOrganization,
  type Exam,
  type InsertExam,
  type ExamSession,
  type InsertExamSession,
  type AuditLog,
  type InsertAuditLog,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for ProctoCore
// This interface defines all CRUD operations needed for the application
// Implement with MemStorage for testing or DatabaseStorage for production

export interface IStorage {
  // Organization operations
  getOrganization(id: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  updateOrganization(id: string, org: Partial<InsertOrganization>): Promise<Organization | undefined>;

  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsersByOrganization(orgId: string): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;

  // Exam operations
  getExam(id: string): Promise<Exam | undefined>;
  getExamsByOrganization(orgId: string): Promise<Exam[]>;
  createExam(exam: InsertExam): Promise<Exam>;
  updateExam(id: string, exam: Partial<InsertExam>): Promise<Exam | undefined>;

  // Exam session operations
  getExamSession(id: string): Promise<ExamSession | undefined>;
  getExamSessionsByExam(examId: string): Promise<ExamSession[]>;
  getExamSessionsByStudent(studentId: string): Promise<ExamSession[]>;
  createExamSession(session: InsertExamSession): Promise<ExamSession>;
  updateExamSession(id: string, session: Partial<InsertExamSession>): Promise<ExamSession | undefined>;

  // Audit log operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogsBySession(sessionId: string): Promise<AuditLog[]>;
}

// In-memory implementation for testing
export class MemStorage implements IStorage {
  private organizations: Map<string, Organization>;
  private users: Map<string, User>;
  private exams: Map<string, Exam>;
  private examSessions: Map<string, ExamSession>;
  private auditLogs: Map<string, AuditLog>;

  constructor() {
    this.organizations = new Map();
    this.users = new Map();
    this.exams = new Map();
    this.examSessions = new Map();
    this.auditLogs = new Map();
  }

  // Organization methods
  async getOrganization(id: string): Promise<Organization | undefined> {
    return this.organizations.get(id);
  }

  async createOrganization(insertOrg: InsertOrganization): Promise<Organization> {
    const id = randomUUID();
    const org: Organization = {
      ...insertOrg,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.organizations.set(id, org);
    return org;
  }

  async updateOrganization(id: string, data: Partial<InsertOrganization>): Promise<Organization | undefined> {
    const org = this.organizations.get(id);
    if (!org) return undefined;

    const updated: Organization = {
      ...org,
      ...data,
      updatedAt: new Date(),
    };
    this.organizations.set(id, updated);
    return updated;
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getUsersByOrganization(orgId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter((user) => user.orgId === orgId);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated: User = {
      ...user,
      ...data,
      updatedAt: new Date(),
    };
    this.users.set(id, updated);
    return updated;
  }

  // Exam methods
  async getExam(id: string): Promise<Exam | undefined> {
    return this.exams.get(id);
  }

  async getExamsByOrganization(orgId: string): Promise<Exam[]> {
    return Array.from(this.exams.values()).filter((exam) => exam.orgId === orgId);
  }

  async createExam(insertExam: InsertExam): Promise<Exam> {
    const id = randomUUID();
    const exam: Exam = {
      ...insertExam,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.exams.set(id, exam);
    return exam;
  }

  async updateExam(id: string, data: Partial<InsertExam>): Promise<Exam | undefined> {
    const exam = this.exams.get(id);
    if (!exam) return undefined;

    const updated: Exam = {
      ...exam,
      ...data,
      updatedAt: new Date(),
    };
    this.exams.set(id, updated);
    return updated;
  }

  // Exam session methods
  async getExamSession(id: string): Promise<ExamSession | undefined> {
    return this.examSessions.get(id);
  }

  async getExamSessionsByExam(examId: string): Promise<ExamSession[]> {
    return Array.from(this.examSessions.values()).filter((session) => session.examId === examId);
  }

  async getExamSessionsByStudent(studentId: string): Promise<ExamSession[]> {
    return Array.from(this.examSessions.values()).filter((session) => session.studentId === studentId);
  }

  async createExamSession(insertSession: InsertExamSession): Promise<ExamSession> {
    const id = randomUUID();
    const session: ExamSession = {
      ...insertSession,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.examSessions.set(id, session);
    return session;
  }

  async updateExamSession(id: string, data: Partial<InsertExamSession>): Promise<ExamSession | undefined> {
    const session = this.examSessions.get(id);
    if (!session) return undefined;

    const updated: ExamSession = {
      ...session,
      ...data,
      updatedAt: new Date(),
    };
    this.examSessions.set(id, updated);
    return updated;
  }

  // Audit log methods
  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const log: AuditLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.auditLogs.set(id, log);
    return log;
  }

  async getAuditLogsBySession(sessionId: string): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values())
      .filter((log) => log.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
}

export const storage = new MemStorage();
