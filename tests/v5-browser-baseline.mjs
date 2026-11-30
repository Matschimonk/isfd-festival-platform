// Run against an explicit local baseline or pilot server with the pinned, existing Playwright runtime.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const [origin, studioOrigin, output, mode = "baseline"] = process.argv.slice(2);
assert(origin && studioOrigin && output, "Pass site URL, Studio URL, screenshot directory and optional pilot mode.");
for (const candidate of [origin, studioOrigin]) {
  const url = new URL(candidate);
  assert.equal(url.hostname, "127.0.0.1", "Use a loopback preview.");
}
const runtime = process.env.ISFD_PLAYWRIGHT_PACKAGE;
assert(runtime, "Set ISFD_PLAYWRIGHT_PACKAGE to the absolute path of the installed playwright package directory.");
const require = createRequire(import.meta.url);
assert.equal(require(join(runtime, "package.json")).version, "1.62.1");
const { chromium } = require(runtime);
const executablePath = process.env.ISFD_CHROMIUM_PATH;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath });
try {
  for (const [name, width, height] of [["desktop", 1440, 1000], ["tablet", 820, 1180], ["mobile", 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", hasTouch: name !== "desktop" });
    for (const locale of ["it", "de", "en"]) {
      const response = await page.goto(new URL(`/${locale}/`, origin).href);
      assert(response?.ok());
      assert.equal(await page.locator("html").getAttribute("lang"), locale);
      assert(await page.locator("main").count());
      assert(await page.locator("nav").count());
      await page.screenshot({ path: join(output, `${mode}-home-${locale}-${name}.png`), animations: "disabled" });
    }
    await page.goto(new URL("/en/films/#film-discovery", origin).href);
    assert(await page.locator("#film-discovery .cinema-film-link").count());
    if (mode === "pilot") {
      const card = page.locator("[data-cinematic-pilot] .cinema-film-link");
      await card.focus();
      assert.match(await card.getAttribute("aria-describedby"), /pilot-synopsis$/);
      assert.equal(await card.locator(".v5-pilot-overlay").evaluate((node) => getComputedStyle(node).opacity), "1");
    }
    await page.screenshot({ path: join(output, `${mode}-films-${name}.png`), animations: "disabled" });
    await page.goto(studioOrigin);
    assert.equal(await page.locator("#languages fieldset").count(), 3);
    await page.screenshot({ path: join(output, `${mode}-studio-${name}.png`), animations: "disabled" });
    if (name === "desktop") {
      const fixture = {
        type: "films", edition: 2026, id: "qa-fixture", status: "published",
        source: "https://example.org/fixture",
        title: { en: "Fixture", it: "Prova", de: "Test" },
        description: { en: "English", it: "Italiano", de: "Deutsch" },
      };
      const importFile = async (records) => page.locator("#import").setInputFiles({
        name: "fixtures.json", mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ version: 1, records })),
      });
      await importFile([fixture]);
      await page.getByText("Imported 1 working records.").waitFor();
      await page.locator("#records").selectOption("0");
      await page.locator("#preview-language").selectOption("it");
      assert.equal(await page.locator("#preview-name").textContent(), "Prova");
      await page.locator('[name="title-de"]').fill("");
      await page.getByRole("button", { name: "Save working record" }).click();
      await page.getByText(/complete title for DE/).waitFor();
      await page.locator('[name="title-de"]').fill("Korrigierter Test");
      await page.getByRole("button", { name: "Save working record" }).click();
      await page.getByText("Working record saved in this tab.").waitFor();
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.locator("#export").click(),
      ]);
      const exported = JSON.parse(await readFile(await download.path(), "utf8"));
      assert.deepEqual(exported, {
        version: 1, records: [{ ...fixture, title: { ...fixture.title, de: "Korrigierter Test" } }],
      });
      await importFile(exported.records);
      await page.getByText("Imported 1 working records.").waitFor();
    }
    await page.close();
  }
} finally {
  await browser.close();
}
