import { defineConfig } from "@playwright/test"

const address = "127.0.0.1:18766"
const viewports = { phone: [390, 844], tablet: [820, 1180], desktop: [1440, 900] }

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://${address}`, trace: "retain-on-failure" },
  projects: Object.entries(viewports).map(([name, [width, height]]) => ({
    name,
    use: { viewport: { width, height } },
  })),
  webServer: {
    command: 'XFEED_DB="$(mktemp -d)/e2e.db" go run .',
    cwd: "../api",
    url: `http://${address}/api/authors`,
    env: { XFEED_TOKEN: "e2e", XFEED_ADDR: address, XFEED_WEB: "../web/out" },
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
