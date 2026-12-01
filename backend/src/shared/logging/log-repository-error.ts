import { logger } from "./logger";

/**
 * Erros de repositorio nao devem derramar stack, SQL ou parametros no stdout.
 * Registra apenas nome e mensagem, no mesmo formato JSON dos demais logs.
 */
export function logRepositoryError(event: string, error: unknown): void {
  logger.error(event, {
    name: error instanceof Error ? error.name : "Error",
    message: error instanceof Error ? error.message : String(error),
  });
}
