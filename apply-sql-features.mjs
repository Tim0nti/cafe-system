import mysql from "mysql2/promise";
import { config } from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, ".env") });

const connection = await mysql.createConnection(process.env.DATABASE_URL);

console.log("📝 Applying SQL procedures, triggers, and views...");

const sqlContent = readFileSync(join(__dirname, "sql_procedures_triggers_views.sql"), "utf-8");

// Разделить на отдельные команды
const statements = sqlContent
  .split("DELIMITER //")
  .join("")
  .split("DELIMITER ;")
  .join("")
  .split("//")
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith("--"));

for (const statement of statements) {
  if (statement.trim()) {
    try {
      await connection.execute(statement);
      console.log("✓ Executed statement");
    } catch (error) {
      // Игнорируем ошибки "already exists"
      if (!error.message.includes("already exists")) {
        console.warn("Warning:", error.message.substring(0, 100));
      }
    }
  }
}

console.log("✅ SQL features applied successfully!");

await connection.end();
