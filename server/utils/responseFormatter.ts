import { Response } from "express";

export interface ApiResponse<T = any> {
  ok: boolean;
  data?: T;
  error?: {
    message: string;
    details?: any;
    code?: string;
  };
  metadata?: {
    timestamp: string;
    requestId?: string;
  };
}

export class ResponseFormatter {
  static success<T>(res: Response, data: T, statusCode: number = 200): Response {
    const response: ApiResponse<T> = {
      ok: true,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    message: string,
    statusCode: number = 500,
    details?: any,
    code?: string,
  ): Response {
    const response: ApiResponse = {
      ok: false,
      error: {
        message,
        details,
        code,
      },
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
    return res.status(statusCode).json(response);
  }

  static validationError(res: Response, errors: any): Response {
    return this.error(res, "Validation failed", 400, errors, "VALIDATION_ERROR");
  }

  static unauthorized(res: Response, message: string = "Unauthorized"): Response {
    return this.error(res, message, 401, undefined, "UNAUTHORIZED");
  }

  static forbidden(res: Response, message: string = "Forbidden"): Response {
    return this.error(res, message, 403, undefined, "FORBIDDEN");
  }

  static notFound(res: Response, message: string = "Resource not found"): Response {
    return this.error(res, message, 404, undefined, "NOT_FOUND");
  }
}
