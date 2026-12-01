import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";
import { ensureSqliteDirectory } from "./src/db/ensure-directory";

config();

const dbFileName = process.env.DB_FILE_NAME || "./data/lms.sqlite";
ensureSqliteDirectory(dbFileName);

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: dbFileName,
  },
});
