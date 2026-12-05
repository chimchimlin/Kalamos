import { expect, test } from "@playwright/test";
import { boot, setDoc } from "./helpers";

test.beforeEach(async ({ page }) => {
  await boot(page);
});

test("a diagram renders at its natural width when the column has room", async ({
  page,
}) => {
  test.setTimeout(30_000);
  await page.setViewportSize({ width: 1400, height: 900 });
  const doc = [
    "```mermaid",
    "flowchart TD",
    "  A[客人按開始下單] --> B{手上有沒用的券？}",
    "  B -->|沒有| C[表單：類型、時間／備註]",
    "  B -->|有| D[表單：類型、要用的券、時間／備註]",
    "```",
    "",
    "after",
  ].join("\n");
  await setDoc(page, doc, doc.length);
  const svg = page.locator(".k-diagram-svg svg");
  await expect(svg).toBeVisible({ timeout: 20_000 });

  const { rendered, natural, box } = await svg.evaluate((el) => {
    const viewBox = el.getAttribute("viewBox")!.split(/\s+/).map(Number);
    return {
      rendered: el.getBoundingClientRect().width,
      natural: viewBox[2],
      box: el.closest(".k-diagram")!.getBoundingClientRect().width,
    };
  });
  // Guard: the column is wide enough, so nothing should shrink the diagram.
  expect(box).toBeGreaterThan(natural);
  expect(Math.abs(rendered - natural)).toBeLessThan(1);
});
