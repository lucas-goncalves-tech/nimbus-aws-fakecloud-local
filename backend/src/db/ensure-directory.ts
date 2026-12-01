import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

/**
 * O SQLite nao cria o diretorio do arquivo automaticamente. Sem isso, um
 * clone limpo falha em `db:migrate`, `db:seed` e na primeira requisicao da API.
 */
export function ensureSqliteDirectory(dbPath: string): void {
  if (dbPath === ":memory:" || dbPath.startsWith("file:")) return;

  const directory = dirname(dbPath);
  if (directory === "." || directory === "/") return;

  mkdirSync(directory, { recursive: true });
}
