import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const [origin, output, baseline] = process.argv.slice(2);
const runtime = process.env.ISFD_PLAYWRIGHT_PACKAGE;
assert(origin && output && runtime, "Pass a preview URL and output directory, and set ISFD_PLAYWRIGHT_PACKAGE.");
for (const url of [origin, baseline].filter(Boolean)) {
  assert.equal(new URL(url).hostname, "127.0.0.1", "Use a loopback preview.");
}
const { chromium } = createRequire(import.meta.url)(runtime);
const browser = await chromium.launch({ executablePath: process.env.ISFD_CHROMIUM_PATH });
const headings = ["EXPLORE", "FESTIVAL EXPERIENCE", "ISFD INFO"];
const destinations = [
  "", "films/", "programme/", "awards/", "awards/#jury", "films/#line-up", "journal/",
  "programme/#social", "academy/", "venues/", "archive/", "festival/", "partners/",
  "partners/#italian-week", "media/", "contact/", "newsletter/",
];
const labels = {
  it: ["Scopri", "Giuria", "Oltre lo schermo", "Partner e sponsor"],
  de: ["Entdecken", "Jury", "Jenseits der Leinwand", "Partner & Sponsoren"],
  en: ["Discover", "Jury", "Beyond the Screen", "Partners & Sponsors"],
};
const desktop = { width: 1440, height: 900 };
const samples = [];
const baselineHeader = new Map();

await mkdir(output, { recursive: true });

async function reviewPage(options) {
  const page = await browser.newPage(options);
  await page.addInitScript(() => {
    const theme = new URLSearchParams(location.search).get("review-theme");
    if (theme) localStorage.setItem("isfd-theme", theme);
  });
  return page;
}

async function home(page, url, locale, theme) {
  await page.emulateMedia({ colorScheme: theme === "day" ? "light" : "dark" });
  const response = await page.goto(new URL(`/${locale}/?v6=1&review-theme=${theme}`, url).href);
  assert(response?.ok());
  await page.locator(".festival-header").waitFor();
  await page.waitForFunction(() => document.fonts.status === "loaded");
  assert.equal(await page.locator("html").getAttribute("lang"), locale);
  assert.equal(await page.locator("html").getAttribute("data-festival-theme"), theme);
}

async function setVideoFrame(page) {
  await page.waitForFunction(() => {
    const video = document.querySelector(".v5-hero video");
    return video && !video.paused && video.readyState >= 2 && video.currentTime > 0;
  });
  await page.locator(".v5-hero video").evaluate(async (video) => {
    video.pause();
    await new Promise((resolve) => {
      video.addEventListener("seeked", resolve, { once: true });
      video.currentTime = 1.4;
    });
  });
}

async function picture(page, file) {
  await page.screenshot({ path: join(output, `${file}.jpg`), quality: 89, animations: "disabled" });
}

function desktopHeader(page) {
  return page.locator(".festival-header :is(.brand, #site-links a, .v3-theme, .ticket-cta, .languages a)")
    .evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [node.textContent, node.getAttribute("href"), ...[x, y, width, height].map(Math.round)];
    }));
}

try {
  if (baseline) {
    const page = await reviewPage({ viewport: desktop });
    for (const theme of ["day", "night"]) {
      await home(page, baseline, "en", theme);
      assert.equal(await page.locator(".menu-toggle").isVisible(), false);
      baselineHeader.set(theme, await desktopHeader(page));
      await setVideoFrame(page);
      await picture(page, `before-desktop-${theme}`);
      await page.setViewportSize({ width: 820, height: 1010 });
      await page.locator(".menu-toggle").click();
      await page.locator("#site-links").waitFor();
      await picture(page, `before-tablet-${theme}`);
      await page.setViewportSize(desktop);
    }
    await page.close();
  }

  for (const [device, viewport, touch] of [
    ["desktop", desktop, false],
    ["tablet", { width: 820, height: 1010 }, true],
    ["mobile", { width: 390, height: 844 }, true],
  ]) {
    const page = await reviewPage({ viewport, hasTouch: touch });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const button = page.locator(".menu-toggle");
    const menu = page.locator("#expanded-site-nav");
    for (const locale of ["it", "de", "en"]) {
      for (const theme of ["day", "night"]) {
        await home(page, origin, locale, theme);
        const header = page.locator(".festival-header");
        const headerHeight = (await header.boundingBox()).height;
        if (locale === "en" && device === "desktop" && baselineHeader.has(theme)) {
          assert.deepEqual(await desktopHeader(page), baselineHeader.get(theme));
        }
        assert.equal(await menu.isVisible(), false);
        await button.click();
        await menu.waitFor();
        assert.equal(await button.getAttribute("aria-expanded"), "true");
        assert.equal((await header.boundingBox()).height, headerHeight);
        assert.deepEqual(await menu.locator("h2").allTextContents(), headings);
        const links = await menu.locator("a").evaluateAll((nodes) =>
          nodes.map((node) => [node.textContent, node.getAttribute("href")]),
        );
        assert.deepEqual(links.map(([, href]) => href), destinations.map((path) => `/${locale}/${path}`));
        assert.deepEqual([0, 4, 7, 12].map((index) => links[index][0]), labels[locale]);
        assert.equal(await menu.locator('[aria-current="page"]').count(), 1);
        const layout = await menu.evaluate((panel) => {
          const box = panel.getBoundingClientRect();
          const grid = panel.querySelector(".silver-menu-columns");
          const divider = getComputedStyle(grid.children[1], "::before");
          const filter = getComputedStyle(panel).backdropFilter;
          return {
            fits: box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight,
            columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
            divider: divider.content !== "none",
            filter,
            documentFits: document.documentElement.scrollWidth <= innerWidth,
          };
        });
        assert.equal(layout.fits, true);
        assert.equal(layout.documentFits, true);
        assert.equal(layout.columns, { desktop: 3, tablet: 2, mobile: 1 }[device]);
        assert.equal(layout.divider, device === "desktop");
        assert.match(layout.filter, theme === "day" ? /^blur\(16px\)/ : /^blur\(15px\)/);
        assert.equal(await menu.getByRole("button").isVisible(), device === "desktop");
        if (locale === "en" && device === "desktop") {
          await page.mouse.move(7, 110);
          await setVideoFrame(page);
          await picture(page, `after-desktop-${theme}`);
          await menu.evaluate((panel) => panel.style.setProperty("--silver-divider", "transparent"));
          await picture(page, `after-desktop-${theme}-no-dividers`);
          await menu.evaluate((panel) => panel.style.removeProperty("--silver-divider"));
          const hovered = menu.locator("a").nth(1);
          await hovered.hover();
          await page.waitForFunction(() => {
            const label = document.querySelector(".silver-menu a:hover span");
            return label && getComputedStyle(label).transform === "matrix(1.03, 0, 0, 1.03, 3, 0)";
          });
          await picture(page, `after-desktop-${theme}-hover`);
        } else if (locale === "en") {
          await picture(page, `after-${device}-${theme}`);
        }
        await page.mouse.click(5, headerHeight + 20);
        assert.equal(await button.getAttribute("aria-expanded"), "false");
      }
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await home(page, origin, "en", "night");
    await button.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.textContent === "Discover");
    assert.equal(await menu.getByRole("button").isVisible(), false);
    assert.equal(await menu.locator("li").first().evaluate((li) => getComputedStyle(li).animationName), "none");
    for (const destination of destinations.slice(1)) {
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").getAttribute("href"), `/en/${destination}`);
    }
    await page.keyboard.press("Escape");
    assert.equal(await menu.isVisible(), false);
    assert.equal(await button.evaluate((element) => element === document.activeElement), true);
    assert.deepEqual(errors, []);
    samples.push(`${device} · DAY and NIGHT · IT, DE and EN · keyboard and reduced motion`);
    await page.close();
  }

  const page = await reviewPage({ viewport: desktop });
  const menu = page.locator("#expanded-site-nav");
  const button = page.locator(".menu-toggle");
  for (const locale of ["it", "de", "en"]) {
    for (const path of destinations.filter((destination) => destination.includes("#"))) {
      const response = await page.goto(new URL(`/${locale}/${path}`, origin).href);
      assert(response?.ok());
      await page.locator(`#${path.split("#")[1]}`).waitFor();
      await button.click();
      const current = menu.locator('[aria-current="location"]');
      await current.waitFor();
      assert.equal(await current.getAttribute("href"), `/${locale}/${path}`);
    }
  }

  await page.addInitScript(() => {
    const createBuffer = AudioContext.prototype.createBuffer;
    window.menuSounds = 0;
    AudioContext.prototype.createBuffer = function (...args) {
      window.menuSounds++;
      return createBuffer.apply(this, args);
    };
  });
  await home(page, origin, "en", "night");
  await button.click();
  const sound = menu.getByRole("button", { name: "Menu sound" });
  assert.equal(await sound.getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(() => window.menuSounds), 0);
  await sound.click();
  assert.equal(await sound.getAttribute("aria-pressed"), "true");
  await menu.locator("a").first().hover();
  assert.equal(await page.evaluate(() => window.menuSounds), 0);
  await button.click();
  await page.waitForFunction(() => window.menuSounds === 1);
  await button.click();
  await page.waitForFunction(() => window.menuSounds === 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  assert.equal(await page.evaluate(() => window.menuSounds), 2);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await home(page, origin, "en", "night");
  await page.waitForFunction(() => {
    const video = document.querySelector(".v5-hero video");
    return video && !video.paused && video.currentTime > .2;
  });
  const video = page.locator(".v5-hero video");
  const sampleVideo = () => video.evaluate(async (element) => {
    const start = element.getVideoPlaybackQuality();
    await new Promise((resolve) => setTimeout(resolve, 750));
    const end = element.getVideoPlaybackQuality();
    return {
      frames: end.totalVideoFrames - start.totalVideoFrames,
      dropped: end.droppedVideoFrames - start.droppedVideoFrames,
      playing: !element.paused && element.muted && element.loop && element.playsInline,
    };
  });
  const closed = await sampleVideo();
  await button.click();
  const open = await sampleVideo();
  assert(closed.playing && open.playing && closed.frames > 0 && open.frames > 0);
  assert(open.dropped < open.frames / 4, JSON.stringify(open));
  samples.push({ video: { closed, open } });
  await page.close();
  console.log(JSON.stringify(samples, null, 2));
} finally {
  await browser.close();
}
