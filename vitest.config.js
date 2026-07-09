import { loadEnvFile } from "node:process";
import { defineConfig } from "vitest/config";

export default defineConfig(() => {
  // Explicitly point to your .env file
  loadEnvFile(".env");

  return {
    test: {},
  };
});
