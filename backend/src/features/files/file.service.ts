import { randomUUID } from "node:crypto";
import { envCheck } from "../../shared/helper/env-check.helper";
import { SqsService } from "../../shared/aws/sqs.service";
import { UploadService, type UploadedFile } from "../upload/upload.service";
import { fileEventSchema, type FileEvent } from "./file-event.dto";
import { FileRepository } from "./file.repository";
import { logger } from "../../shared/logging/logger";

/**
 * Orquestra o fluxo Nimbus: S3 -> registro PENDING no DynamoDB -> mensagem
 * na SQS. A Lambda consumidora atualiza o registro para PROCESSED.
 */
export class FileService {
  constructor(
    private readonly uploadService: UploadService,
    private readonly repository: FileRepository = new FileRepository(),
    private readonly events: SqsService = new SqsService()
  ) {}

  async upload(stream: NodeJS.ReadableStream, fileName: string): Promise<UploadedFile> {
    const uploaded = await this.uploadService.save(stream, fileName);

    const event: FileEvent = fileEventSchema.parse({
      version: 1,
      fileId: randomUUID(),
      bucket: envCheck().S3_BUCKET,
      key: uploaded.key,
      etag: uploaded.etag,
      contentType: uploaded.contentType,
      size: uploaded.size,
      uploadedAt: new Date().toISOString(),
    });

    let pendingCreated = false;
    try {
      await this.repository.createPending(event);
      pendingCreated = true;
      await this.events.publish(event);
    } catch (error) {
      // Compensacao: sem publicacao nao deve sobrar objeto ou registro PENDING.
      try {
        if (pendingCreated) {
          await this.repository.markFailed(event.fileId, "FALHA_PUBLICACAO_SQS");
        }
        await this.uploadService.rm(uploaded.key);
      } catch (cleanupError) {
        logger.error("upload_cleanup_failed", {
          fileId: event.fileId,
          name: cleanupError instanceof Error ? cleanupError.name : "Error",
          message: cleanupError instanceof Error ? cleanupError.message : String(cleanupError),
        });
      }
      throw error;
    }

    return uploaded;
  }
}
