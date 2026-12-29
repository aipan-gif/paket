// Inställningar för gränssnittstesterna. Kör: npm run test:ui
import { defineConfig } from "playwright/test";

export default defineConfig({
  testDir: "ui-tests",
  use: { baseURL: "http://localhost:3000" },
  webServer: { command: "node server.js", url: "http://localhost:3000", reuseExistingServer: true }
});
