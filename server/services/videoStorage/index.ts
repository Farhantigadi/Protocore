/**
 * VideoStorageService Interface
 * 
 * This is the pluggable video storage contract for ProctoCore.
 * Implementations can be swapped without changing business logic.
 * 
 * Current implementation: YouTube plugin (for testing only)
 * Future implementation: S3 plugin (production-ready)
 * 
 * IMPORTANT SECURITY NOTES:
 * - YouTube storage is ONLY for testing mode with unlisted videos
 * - Production MUST use private storage (S3) with proper retention policies
 * - Ensure proper user consent for video recording
 * - Videos contain sensitive exam data and must be handled securely
 */

export interface IVideoStoragePlugin {
  /**
   * Upload a video chunk
   * @param sessionId - Unique session identifier
   * @param chunk - Buffer containing video data
   * @param index - Chunk index for ordering
   * @returns Promise with chunk upload result
   */
  uploadChunk(sessionId: string, chunk: Buffer, index: number): Promise<UploadChunkResult>;

  /**
   * Finalize video upload and assemble chunks
   * @param sessionId - Session identifier
   * @returns Promise with finalized upload result including public URL
   */
  finalizeUpload(sessionId: string): Promise<FinalizeUploadResult>;

  /**
   * Get public link for a video
   * @param videoId - Video identifier
   * @returns Promise with public URL
   */
  getPublicLink(videoId: string): Promise<string>;

  /**
   * Delete a video from storage
   * @param videoId - Video identifier
   * @returns Promise with deletion success status
   */
  deleteVideo(videoId: string): Promise<boolean>;
}

export interface UploadChunkResult {
  ok: boolean;
  chunkId: string;
  sessionId: string;
}

export interface FinalizeUploadResult {
  ok: boolean;
  publicUrl: string;
  videoId: string;
}

// Import the current plugin (YouTube for testing)
import { YouTubeStoragePlugin } from "./youtube.plugin";

/**
 * VideoStorageService
 * 
 * Singleton service that uses the configured storage plugin.
 * To swap plugins, simply change the import and instantiation below.
 * 
 * Example for S3:
 * import { S3StoragePlugin } from "./s3.plugin";
 * export const VideoStorageService: IVideoStoragePlugin = new S3StoragePlugin();
 */
export const VideoStorageService: IVideoStoragePlugin = new YouTubeStoragePlugin();

/**
 * Plugin Factory (for advanced use cases)
 * Allows dynamic plugin selection based on environment or configuration
 */
export class VideoStorageFactory {
  static createPlugin(type: "youtube" | "s3"): IVideoStoragePlugin {
    switch (type) {
      case "youtube":
        return new YouTubeStoragePlugin();
      case "s3":
        // TODO: Implement S3 plugin
        // return new S3StoragePlugin();
        throw new Error("S3 plugin not yet implemented");
      default:
        throw new Error(`Unknown storage plugin type: ${type}`);
    }
  }
}
