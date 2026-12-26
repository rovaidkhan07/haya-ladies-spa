/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  DB: D1Database;
  ASSETS: Fetcher;
  NEXT_TELEMETRY_DISABLED: "1";
  SESSION_SECRET: string;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD: string;
  DATABASE_URL: string;
}
