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
      posts: [
        post(1, `Bản phát hành mới ${project.name}`),
        post(2, `Ghi chú thứ hai ${project.name}`),
      ],
      news: [
        { id: btoa("AiTrend:1000"), title: "Tin thử nghiệm", meta: "vừa xong" },
      ],
      errors: [],
    },
  })
  expect(response.status()).toBe(204)
  for (const number of [1, 2]) {
    await request.patch(`/api/posts/${author}-${number}`, {
      data: { label: null },
    })
  }
})

async function openView(page: Page, name: string) {
  const item = page.getByRole("button", { name, exact: true })
  if (!(await item.isVisible()))
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
  await item.click()
}

async function openFeed(page: Page, project: string) {
  await page.goto("/")
  const searched = page.waitForResponse((response) =>
    response.url().includes(`q=e2e-${project}`)
  )
  await page.getByLabel("Tìm trong bài").fill(`e2e-${project}`)
  await searched
  await expect(
    page.getByRole("heading", { name: "Chưa xem · 2" })
  ).toBeVisible()
}

const keepButtons = (page: Page, project: string) =>
  page.getByRole("button", { name: `Giữ bài của e2e-${project}`, exact: true })

const patched = (page: Page) =>
  page.waitForResponse((response) => response.request().method() === "PATCH")

test.afterEach(async ({ page }) => {
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  )
  expect(overflows).toBe(false)
})

test.describe("điện thoại: vuốt thẻ", () => {
  test.skip(({ viewport }) => viewport!.width >= 768)

  test("vuốt phải để giữ, hoàn tác được, hết thẻ thì báo Hết", async ({
    page,
  }, { project }) => {
    await openFeed(page, project.name)
    const card = page.getByTestId("swipe-card")
    await expect(card).toContainText("Bản phát hành mới")

    const box = (await card.boundingBox())!
    const saved = patched(page)
    await page.mouse.move(box.x + 40, box.y + 40)
    await page.mouse.down()
    await page.mouse.move(box.x + 240, box.y + 40, { steps: 8 })
    await page.mouse.up()
    expect((await saved).status()).toBe(204)
    await expect(card).toContainText("Ghi chú thứ hai")

    await page.getByRole("button", { name: "Hoàn tác" }).click()
    await expect(card).toContainText("Bản phát hành mới")

    await page
      .getByRole("button", { name: `Bỏ bài của e2e-${project.name}` })
      .click()
    await expect(card).toContainText("Ghi chú thứ hai")
    await page
      .getByRole("button", { name: `Bỏ bài của e2e-${project.name}` })
      .click()
    await expect(page.getByText("Hết.", { exact: true })).toBeVisible()
  })

  test("chạm thẻ thì đọc hết bài, giữ trong đó thì sang thẻ sau", async ({
    page,
  }, { project }) => {
    await openFeed(page, project.name)
    const card = page.getByTestId("swipe-card")
    await card.click({ position: { x: 40, y: 40 } })
    const detail = page.getByRole("dialog")
    await expect(detail).toContainText("Bản phát hành mới")
    await detail.getByRole("button", { name: "Giữ", exact: true }).click()
    await expect(card).toContainText("Ghi chú thứ hai")
    await page.getByRole("button", { name: "Hoàn tác" }).click()
    await expect(card).toContainText("Bản phát hành mới")
  })

  test("lọc dùng select của hệ điều hành", async ({ page }, { project }) => {
    await openFeed(page, project.name)
    await page.getByRole("button", { name: "Lọc" }).click()
    const range = page.getByRole("combobox", { name: "Thời gian" })
    await expect(range).toHaveJSProperty("tagName", "SELECT")
    await range.selectOption({ index: 1 })
    await expect(range).not.toHaveValue("")
    await page.getByRole("button", { name: "Xong" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()
  })

  test("chọn người ở khung Người thì ra bài của họ", async ({ page }, {
    project,
  }) => {
    await page.route("**/api/authors", (route) =>
      route.fulfill({
        json: Array.from({ length: 12 }, (_, i) => ({
          author: `nguoi${i}`,
          unseen: 12 - i,
        })),
      })
    )
    await openFeed(page, project.name)
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
    await page.getByRole("button", { name: "Người", exact: true }).click()
    await expect(
      page.getByRole("heading", { name: "Người · 12" })
    ).toBeVisible()
    await page.getByLabel("Tìm người").fill("nguoi11")
    const asked = page.waitForRequest((request) =>
      request.url().includes("author=nguoi11")
    )
    await page.getByRole("button", { name: /^nguoi11/ }).click()
    await asked
    await expect(page.getByLabel("Tìm người")).toBeHidden()
    await page.getByRole("button", { name: "Về danh sách người" }).click()
    await expect(page.getByLabel("Tìm người")).toBeVisible()
  })

  test("đọc danh sách người lỗi thì báo lỗi, không báo trống", async ({
    page,
  }, { project }) => {
    await page.route("**/api/authors", (route) =>
      route.fulfill({ status: 500 })
    )
    await openFeed(page, project.name)
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
    await page.getByRole("button", { name: "Người", exact: true }).click()
    await expect(page.getByText("Không đọc được dữ liệu")).toBeVisible()
    await expect(page.getByText("Không có ai")).toBeHidden()
  })

  test.describe("cảm ứng", () => {
    test.use({ hasTouch: true })

    test("chạm thẻ để đọc không bấm luôn vào link bên dưới ngón tay", async ({
      page,
      context,
    }, { project }) => {
      await page.route("**/api/posts?*", async (route) => {
        const response = await route.fetch()
        const body = await response.json()
        for (const post of body.posts)
          post.links = Array.from(
            { length: 40 },
            (_, i) => `https://example.com/${i}`
          )
        await route.fulfill({ response, json: body })
      })
      await context.route("https://example.com/**", (route) => route.abort())
      await openFeed(page, project.name)
      const box = (await page.getByTestId("swipe-card").boundingBox())!
      const opened: string[] = []
      context.on("page", (popup) => opened.push(popup.url()))

      await page.touchscreen.tap(box.x + 60, box.y + box.height / 2)

      await expect(page.getByRole("dialog")).toBeVisible()
      await page.getByRole("button", { name: "Đóng" }).tap()
      await expect(page.getByRole("dialog")).toBeHidden()
      expect(opened).toEqual([])
    })
  })

  test("lưu lỗi thì không đổi thẻ đang xem, bài lỗi vẫn chờ và có thông báo", async ({
    page,
  }, { project }) => {
    await openFeed(page, project.name)
    await page.route("**/api/posts/*", (route) =>
      route.fulfill({ status: 500 })
    )
    await keepButtons(page, project.name).click()
    await expect(
      page.getByRole("alert").filter({ hasText: "Không lưu được" })
    ).toBeVisible()
    await expect(page.getByTestId("swipe-card")).toContainText(
      "Ghi chú thứ hai"
    )
    await expect(
      page.getByRole("heading", { name: "Chưa xem · 2" })
    ).toBeVisible()
  })

  test("xoay ngang vẫn bấm được nút khi đã có thanh copy", async ({ page }, {
    project,
  }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await openFeed(page, project.name)
    await keepButtons(page, project.name).click()
    await expect(page.getByRole("button", { name: /Copy/ })).toBeVisible()
    await keepButtons(page, project.name).click({ timeout: 5000 })
    await expect(page.getByText("Hết.", { exact: true })).toBeVisible()
  })
})

test.describe("màn rộng: bảng ghim", () => {
  test.skip(({ viewport }) => viewport!.width < 768)

  test("bấm card thì đọc hết bài, giữ được ngay trong đó", async ({ page }, {
    project,
  }) => {
    await openFeed(page, project.name)
    await page
      .getByRole("button", { name: `Đọc bài của e2e-${project.name}` })
      .first()
      .click()
    const detail = page.getByRole("dialog")
    await expect(detail).toContainText("Bản phát hành mới")
    await expect(detail.getByRole("button", { name: "Đóng" })).toBeFocused()
    await detail.getByRole("button", { name: "Giữ", exact: true }).click()
    await expect(detail).toBeHidden()
    const keep = keepButtons(page, project.name).first()
    await expect(keep).toHaveAttribute("aria-pressed", "true")
    await keep.click()
    await expect(keep).toHaveAttribute("aria-pressed", "false")
  })

  test("chọn bài, tải lại vẫn còn, copy được cho Claude", async ({
    page,
    context,
  }, { project }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await openFeed(page, project.name)
    const tile = keepButtons(page, project.name).first()
    const saved = patched(page)
    await tile.click()
    expect((await saved).status()).toBe(204)
    await expect(tile).toHaveAttribute("aria-pressed", "true")

    await page.getByRole("button", { name: /Copy \d+ bài cho Claude/ }).click()
    await expect(page.getByRole("button", { name: "Đã copy" })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      `e2e-${project.name}`
    )

    await page.reload()
    await openView(page, "Đã giữ")
    await expect(keepButtons(page, project.name)).toHaveCount(1)
    await keepButtons(page, project.name).click()
    await expect(keepButtons(page, project.name)).toHaveAttribute(
      "aria-pressed",
      "false"
    )
  })

  test("bỏ phần còn lại thì chỉ giữ bài đã chọn", async ({ page }, {
    project,
  }) => {
    await openFeed(page, project.name)
    await keepButtons(page, project.name).first().click()
    await page.getByRole("button", { name: "Bỏ 1 bài chưa chọn" }).click()
    await expect(keepButtons(page, project.name)).toHaveCount(0)
    await page.getByRole("button", { name: "Hoàn tác bỏ 1 bài" }).click()
    await expect(keepButtons(page, project.name)).toHaveCount(1)
    await openView(page, "Đã giữ")
    await expect(keepButtons(page, project.name)).toHaveCount(1)
    await keepButtons(page, project.name).click()
  })

  test("lưu lỗi thì bỏ chọn và có thông báo", async ({ page }, { project }) => {
    await openFeed(page, project.name)
    await page.route("**/api/posts/*", (route) =>
      route.fulfill({ status: 500 })
    )
    await keepButtons(page, project.name).first().click()
    await keepButtons(page, project.name).first().click()
    await expect(
      page.getByRole("alert").filter({ hasText: "Không lưu được" })
    ).toBeVisible()
    await expect(keepButtons(page, project.name).first()).toHaveAttribute(
      "aria-pressed",
      "false"
    )
  })
})

test("tìm được chữ có dấu, không phân biệt hoa thường", async ({ page }, {
  project,
}) => {
  await openFeed(page, project.name)
  await page.getByLabel("Tìm trong bài").fill(`PHÁT HÀNH MỚI ${project.name}`)
  await expect(
    page.getByRole("heading", { name: "Chưa xem · 1" })
  ).toBeVisible()
})

test("đổi nền tối và giữ sau khi tải lại", async ({ page }) => {
  await page.setViewportSize({
    width: Math.min(page.viewportSize()!.width, 360),
    height: 640,
  })
  await page.goto("/")
  const dark = page.getByRole("button", { name: "Tối", exact: true })
  if (!(await dark.isVisible()))
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
  await dark.click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
})

test("xem được tin và trạng thái lần lấy", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.locator("header").getByRole("button", { name: /Lấy lúc .* 2 bài/ })
  ).toBeVisible()
  await openView(page, "Today's News")
  await expect(
    page.getByRole("link", { name: /Tin thử nghiệm/ })
  ).toHaveAttribute("href", "https://x.com/i/trending/1000")
})
