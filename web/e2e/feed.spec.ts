import { expect, test, type Page } from "@playwright/test"

test.beforeEach(async ({ request }, { project }) => {
  const author = `e2e-${project.name}`
  const post = (number: number, text: string) => ({
    id: `${author}-${number}`,
    url: `https://x.com/${author}/status/${number}`,
    author,
    text,
    posted_at: new Date(Date.now() - number * 60_000).toISOString(),
    likes: number,
  })
  const response = await request.post("/api/ingest", {
    headers: { Authorization: "Bearer e2e" },
    data: {
      posts: [post(1, `Bản phát hành mới ${project.name}`), post(2, `Ghi chú thứ hai ${project.name}`)],
      news: [{ id: btoa("AiTrend:1000"), title: "Tin thử nghiệm", meta: "vừa xong" }],
      errors: [],
    },
  })
  expect(response.status()).toBe(204)
})

async function openView(page: Page, name: string) {
  const item = page.getByRole("button", { name, exact: true })
  if (!(await item.isVisible())) await page.getByRole("button", { name: "Toggle Sidebar" }).click()
  await item.click()
}

const keepButtons = (page: Page, project: string) =>
  page.getByRole("button", { name: `Giữ bài của e2e-${project}`, exact: true })

test.afterEach(async ({ page }) => {
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflows).toBe(false)
})

test("giữ một bài, tải lại vẫn còn, bỏ đánh dấu được", async ({ page }, { project }) => {
  await page.goto("/")
  await expect(keepButtons(page, project.name)).toHaveCount(2)

  const saved = page.waitForResponse((response) => response.request().method() === "PATCH")
  await keepButtons(page, project.name).first().click()
  expect((await saved).status()).toBe(204)
  await expect(keepButtons(page, project.name)).toHaveCount(1)

  await page.reload()
  await expect(keepButtons(page, project.name)).toHaveCount(1)
  await openView(page, "Đã giữ")
  await expect(keepButtons(page, project.name)).toHaveCount(1)

  await keepButtons(page, project.name).click()
  await expect(keepButtons(page, project.name)).toHaveCount(0)
  await openView(page, "Chưa xem")
  await expect(keepButtons(page, project.name)).toHaveCount(2)
})

test("lưu lỗi thì bài quay lại và có thông báo", async ({ page }, { project }) => {
  await page.route("**/api/posts/*", (route) => route.fulfill({ status: 500 }))
  await page.goto("/")
  await keepButtons(page, project.name).first().click()
  await expect(page.getByRole("alert").filter({ hasText: "Không lưu được" })).toBeVisible()
  await expect(keepButtons(page, project.name)).toHaveCount(2)
})

test("tìm được chữ có dấu, không phân biệt hoa thường", async ({ page }, { project }) => {
  await page.goto("/")
  await expect(keepButtons(page, project.name)).toHaveCount(2)
  await page.getByLabel("Tìm trong bài").fill(`PHÁT HÀNH MỚI ${project.name}`)
  await expect(keepButtons(page, project.name)).toHaveCount(1)
})

test("xem được tin và trạng thái lần lấy", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("header").getByRole("button", { name: /Lấy lúc .* 2 bài/ })).toBeVisible()
  await openView(page, "Today's News")
  await expect(page.getByRole("link", { name: /Tin thử nghiệm/ })).toHaveAttribute("href", "https://x.com/i/trending/1000")
})
