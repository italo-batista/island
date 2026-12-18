import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/** E2E runs against the fixture posts, never the real ones (research R11). */
export const POSTS_DIR = "tests/fixtures/posts";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/pt`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: { ...process.env, ISLAND_POSTS_DIR: POSTS_DIR } as Record<string, string>,
  },
});
