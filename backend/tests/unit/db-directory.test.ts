import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ensureSqliteDirectory } from "../../src/db/ensure-directory";

describe("ensureSqliteDirectory", () => {
  it("cria o diretorio do arquivo SQLite antes da primeira conexao", () => {
    const root = mkdtempSync(join(tmpdir(), "nimbus-db-"));
    try {
      const dbPath = join(root, "aninhado", "lms.sqlite");
      ensureSqliteDirectory(dbPath);
      expect(existsSync(join(root, "aninhado"))).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("aceita bancos em memoria sem tentar criar diretorios", () => {
    expect(() => ensureSqliteDirectory(":memory:")).not.toThrow();
    expect(() => ensureSqliteDirectory("file::memory:?cache=shared")).not.toThrow();
  });
});
