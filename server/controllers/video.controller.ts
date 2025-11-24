import { Request, Response } from "express";
import { ResponseFormatter } from "../utils/responseFormatter";
import { VideoStorageService } from "../services/videoStorage";
import { logger } from "../utils/logger";

/**
 * Video controller for handling video uploads and management
 * Uses pluggable VideoStorageService
 */
export class VideoController {
  /**
   * POST /api/v1/video/test-upload
   * Test endpoint for video storage plugin
   * Demonstrates the pluggable video storage system
   */
  static async testUpload(req: Request, res: Response): Promise<Response> {
    try {
      const sessionId = req.body.sessionId || "test-session-" + Date.now();

      logger.info("Test video upload initiated", { sessionId });

      // Simulate chunk upload
      const mockChunk = Buffer.from("mock video data");
      const chunkResult = await VideoStorageService.uploadChunk(sessionId, mockChunk, 0);

      logger.info("Chunk uploaded", chunkResult);

      // Finalize upload
      const finalResult = await VideoStorageService.finalizeUpload(sessionId);

      logger.info("Upload finalized", finalResult);

      return ResponseFormatter.success(res, {
        ok: true,
        sessionId,
        publicUrl: finalResult.publicUrl,
        message: "Test upload successful (using mocked YouTube plugin)",
      });
    } catch (error) {
      logger.error("Test upload failed", error);
      return ResponseFormatter.error(
        res,
        error instanceof Error ? error.message : "Upload failed",
        500,
      );
    }
  }

  /**
   * POST /api/v1/video/upload-chunk
   * Upload a video chunk for an exam session
   * TODO: Implement authentication and session validation
   */
  static async uploadChunk(req: Request, res: Response): Promise<Response> {
    try {
      const { sessionId, chunkIndex } = req.body;
      const chunk = req.body.chunk; // In real implementation, handle multipart/form-data

      if (!sessionId || chunkIndex === undefined || !chunk) {
        return ResponseFormatter.validationError(res, [
          { message: "sessionId, chunkIndex, and chunk are required" },
        ]);
      }

      const result = await VideoStorageService.uploadChunk(
        sessionId,
        Buffer.from(chunk),
        chunkIndex,
      );

      return ResponseFormatter.success(res, result);
    } catch (error) {
      logger.error("Chunk upload failed", error);
      return ResponseFormatter.error(
        res,
        error instanceof Error ? error.message : "Chunk upload failed",
        500,
      );
    }
  }

  /**
   * POST /api/v1/video/finalize
   * Finalize video upload and get public URL
   * TODO: Update exam session with video URL
   */
  static async finalizeUpload(req: Request, res: Response): Promise<Response> {
    try {
      const { sessionId } = req.body;

      if (!sessionId) {
        return ResponseFormatter.validationError(res, [{ message: "sessionId is required" }]);
      }

      const result = await VideoStorageService.finalizeUpload(sessionId);

      // TODO: Update exam session in database with video URL

      return ResponseFormatter.success(res, result);
    } catch (error) {
      logger.error("Finalize upload failed", error);
      return ResponseFormatter.error(
        res,
        error instanceof Error ? error.message : "Finalize upload failed",
        500,
      );
    }
  }

  /**
   * GET /api/v1/video/:videoId
   * Get public link for a video
   */
  static async getVideoLink(req: Request, res: Response): Promise<Response> {
    try {
      const { videoId } = req.params;

      const publicUrl = await VideoStorageService.getPublicLink(videoId);

      return ResponseFormatter.success(res, { publicUrl });
    } catch (error) {
      logger.error("Get video link failed", error);
      return ResponseFormatter.error(
        res,
        error instanceof Error ? error.message : "Failed to get video link",
        500,
      );
    }
  }

  /**
   * DELETE /api/v1/video/:videoId
   * Delete a video from storage
   * TODO: Implement authorization checks
   */
  static async deleteVideo(req: Request, res: Response): Promise<Response> {
    try {
      const { videoId } = req.params;

      const result = await VideoStorageService.deleteVideo(videoId);

      return ResponseFormatter.success(res, {
        deleted: result,
        message: result ? "Video deleted successfully" : "Video not found",
      });
    } catch (error) {
      logger.error("Delete video failed", error);
      return ResponseFormatter.error(
        res,
        error instanceof Error ? error.message : "Failed to delete video",
        500,
      );
    }
  }
}
