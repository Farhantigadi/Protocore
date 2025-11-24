import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";
import { ResponseFormatter } from "../utils/responseFormatter";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any,
  ) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  if (err instanceof AppError) {
    return ResponseFormatter.error(res, err.message, err.statusCode, err.details, err.code);
  }

  // Handle unexpected errors
  return ResponseFormatter.error(
    res,
    "An unexpected error occurred",
    500,
    process.env.NODE_ENV === "development" ? err.stack : undefined,
    "INTERNAL_SERVER_ERROR",
  );
};

export const notFoundHandler = (req: Request, res: Response) => {
  return ResponseFormatter.notFound(res, `Route ${req.method} ${req.url} not found`);
};
