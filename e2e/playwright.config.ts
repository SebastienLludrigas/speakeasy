import { defineConfig, devices } from "@playwright/test";
import { allowedEmail, appUrl, projectId } from "./fixtures";

/**
 * Chromium at 1440 px and WebKit at 390 px, one test at a time. Starts its own
 * emulators and the built app, and never reuses ones already running, which
 * could be in real mode.
 */
export default defineConfig({
  testDir: ".",
  outputDir: "../test-results",
  workers: 1,
  forbidOnly: true,
  reporter: "list",
  use: { baseURL: appUrl, trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium-1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    { name: "webkit-390", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: `npm run build && firebase emulators:start --project ${projectId}`,
    cwd: "..",
    env: { ALLOWED_EMAILS: allowedEmail, AI_MODE: "fake" },
    // Hosting answers before the functions are loaded, so wait for the last line.
    wait: { stdout: /All emulators ready/ },
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGINT", timeout: 20_000 },
    timeout: 180_000,
  },
});
