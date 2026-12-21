import { spawnSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL é necessária para aplicar as migrations.");
  }

  const migrationUrl = new URL(process.env.DATABASE_URL);
  if (
    migrationUrl.hostname.endsWith(".pooler.supabase.com") &&
    migrationUrl.port === "6543"
  ) {
    migrationUrl.port = "5432";
  }

  const resultado = spawnSync("npx", ["prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: migrationUrl.toString() },
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) process.exit(resultado.status ?? 1);
}
