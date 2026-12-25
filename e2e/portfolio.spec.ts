import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";

async function dismissIntro(page: Page) {
  // Wait for the desktop's mount effect before interacting with SSR markup.
  await page.locator("html[data-low-motion]").waitFor({ state: "attached" });
  await page.locator(".desktop-grid-scroll").waitFor({ state: "visible" });
  await page.waitForFunction(() => localStorage.getItem("ayushos:v1:bootSeen") === "true");
  await page.getByRole("button", { name: "Enter desktop" }).waitFor({ state: "hidden" });
}

async function openFromLauncher(page: Page, title: string) {
  await page.getByRole("button", { name: "Open AyushOS app launcher" }).click();
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  await page.getByRole("dialog", { name: "AyushOS application menu" }).getByRole("button", { name: new RegExp(`^${escaped}\\b`) }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await dismissIntro(page);
});

test("hydrates the desktop without browser errors", async ({ browser }) => {
  const page = await browser.newPage();
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") browserErrors.push(message.text()); });
  await page.goto("/");
  await dismissIntro(page);
  await expect(page.locator(".clock-time")).not.toHaveText("--:--");
  expect(browserErrors).toEqual([]);
  await page.close();
});

test("opens project case files and keeps one window per app", async ({ page }) => {
  await page.getByRole("button", { name: /^Open Projects/ }).click();
  const projectWindow = page.getByRole("region", { name: "Projects", exact: true });
  await expect(projectWindow).toBeVisible();
  await openFromLauncher(page, "Projects");
  await expect(page.getByRole("region", { name: "Projects", exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "RailPulseAI" }).click();
  await expect(page.getByRole("heading", { name: "RailPulseAI", exact: true })).toBeVisible();
});

test("opens the command palette and finds resume and skills from the keyboard", async ({ page }) => {
  await page.keyboard.press("Control+k");
  const input = page.getByRole("textbox", { name: "Search apps, skills, and projects" });
  await expect(input).toBeVisible();
  await input.fill("resume");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Resume", exact: true })).toBeVisible();
  await page.keyboard.press("Control+k");
  const secondSearch = page.getByRole("textbox", { name: "Search apps, skills, and projects" });
  await secondSearch.fill("React");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Skills", exact: true })).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`About Me shows the profile and filters technologies at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openFromLauncher(page, "About Me");
    const about = page.getByRole("region", { name: "About Me", exact: true });
    await expect(about.getByRole("heading", { name: /Hey! I.m Ayush Verma/ })).toBeVisible();
    await expect(about).toContainText("GLA University, Mathura");
    await expect(about).toContainText("Expected graduation in 2027");
    const filters = about.getByRole("group", { name: "Filter technologies" });
    const chips = about.locator(".skill-chips button");
    await expect(chips).toHaveCount(21);
    await filters.getByRole("button", { name: "Tools" }).click();
    await expect(chips).toHaveCount(4);
    await about.getByRole("button", { name: "Postman" }).click();
    await expect(about.getByRole("status")).toContainText("Testing API requests");
    await filters.getByRole("button", { name: "All" }).click();
    await expect(chips).toHaveCount(21);
    const content = about.locator(".window-content");
    expect(await content.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await about.getByRole("button", { name: /Open to internships/ }).click();
    await expect(page.getByRole("region", { name: "Contact", exact: true })).toBeVisible();
  });
}

test("opens every registered application from the launcher", async ({ page }) => {
  test.setTimeout(120_000);
  const titles = ["Projects", "Skills", "Resume", "Certifications", "Journey", "About Me", "Voice Demo", "Games", "Notes", "Whiteboard", "Browser", "Contact", "Case Files", "GitHub", "Music Player", "Learn", "Portfolio Search", "How It Works", "Settings"];
  for (const title of titles) {
    await openFromLauncher(page, title);
    const appWindow = page.getByRole("region", { name: title, exact: true });
    await expect(appWindow, `${title} should open`).toBeVisible();
    await expect(appWindow).toHaveClass(/window-maximized/);
    await appWindow.getByRole("button", { name: `Close ${title}` }).click();
    await expect(appWindow).toBeHidden();
  }
});

test("switches through all five desktop environments", async ({ page }) => {
  const choices = [
    ["Pixel meadow", "day"], ["Moonlit hills", "night"], ["Cyber night", "cyber"], ["Classic aurora", "classic"], ["Sunset valley", "sunset"],
  ];
  for (const [label, id] of choices) {
    await page.locator(".theme-menu-button").click();
    await page.getByRole("menuitemradio", { name: label }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
  }
});

test("runs the local portfolio assistant without a speech permission", async ({ page }) => {
  await openFromLauncher(page, "Voice Demo");
  const app = page.getByRole("region", { name: "Voice Demo", exact: true });
  await app.getByLabel("Ask about Ayush").fill("What is RailPulseAI?");
  await app.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(app.locator(".voice-answer")).toBeVisible();
  await expect(app.locator(".voice-consent input")).not.toBeChecked();
});

test("animates the companion on greeting, drag, playback and pause", async ({ page }) => {
  const sprite = page.locator(".pixel-companion");
  const character = sprite.getByRole("button", { name: "Move and greet the developer companion" });
  await expect(sprite).toHaveClass(/mood-wave/);
  await expect(sprite).toHaveClass(/mood-idle/, { timeout: 8500 });
  await expect(sprite.locator(".eyes-open")).toHaveCSS("animation-name", "companion-blink");
  await expect(sprite.locator(".companion-torso")).toHaveCSS("animation-name", "companion-breathe");
  const box = (await character.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 65);
  await page.mouse.down();
  await page.mouse.move(box.x - 40, box.y + 25, { steps: 4 });
  await expect(sprite).toHaveClass(/mood-dragging/);
  await page.mouse.up();
  await expect(sprite).toHaveClass(/mood-idle/);
  await character.click();
  await expect(sprite.locator(".companion-forearm")).toHaveCSS("animation-name", "companion-wave");
  await expect(sprite.getByRole("status")).toContainText("explore");
  const mini = page.locator(".retro-music-mini");
  await mini.getByLabel("Play", { exact: true }).click();
  await expect(sprite.locator(".music-note")).toHaveCount(2);
  const head = sprite.locator(".companion-head");
  await expect(head).toHaveCSS("animation-duration", "0.625s");
  await mini.getByLabel("Next track").click();
  await expect(head).toHaveCSS("animation-duration", "0.5s");
  await mini.getByLabel("Next track").click();
  await expect(head).toHaveCSS("animation-duration", "0.75s");
  await mini.getByLabel("Pause", { exact: true }).click();
  await expect(sprite).not.toHaveClass(/is-dancing/);
  await expect(sprite.locator(".music-note")).toHaveCount(0);
  await sprite.getByLabel("Hide companion").click();
  await page.getByRole("button", { name: "Show companion" }).click();
  await expect(character).toBeVisible();
});

test("keeps the companion still when reduced motion is enabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await dismissIntro(page);
  const sprite = page.locator(".pixel-companion");
  await page.locator(".retro-music-mini .music-play").click();
  await expect(page.locator("audio.audio-engine")).toHaveJSProperty("paused", false);
  await expect(sprite).not.toHaveClass(/is-dancing/);
  await expect(sprite.locator(".companion-torso")).toHaveCSS("animation-name", "none");
});

test("plays the theme without a file, shares controls and plays local tracks", async ({ page }) => {
  const mini = page.getByRole("complementary", { name: "Local music player" });
  const audio = page.locator("audio.audio-engine");
  await expect(page.locator(".desktop-scene-label")).toHaveCount(0);
  await expect(audio).toHaveJSProperty("paused", true);
  await mini.getByRole("button", { name: "Play", exact: true }).click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.2);
  await expect(audio).toHaveJSProperty("loop", false);
  await mini.getByRole("button", { name: "Pause" }).click();
  await expect(audio).toHaveJSProperty("paused", true);
  await mini.getByLabel("Track progress").fill("15");
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => Math.round(a.currentTime))).toBe(15);
  await mini.getByLabel("Music volume").fill("0.25");
  await expect(audio).toHaveJSProperty("volume", .25);
  await mini.getByRole("button", { name: "Mute music" }).click();
  await expect(audio).toHaveJSProperty("muted", true);
  await mini.getByRole("button", { name: "Unmute music" }).click();
  await mini.getByRole("button", { name: "Play", exact: true }).click();
  await mini.getByLabel("Minimize music player").click();
  await expect(audio).toHaveJSProperty("paused", false);
  await page.getByLabel("Restore music player").click();
  await openFromLauncher(page, "Music Player");
  const app = page.getByRole("region", { name: "Music Player", exact: true });
  await app.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(audio).toHaveJSProperty("paused", true);
  await page.getByLabel("Choose local audio files").setInputFiles({
    name: "test.mp3", mimeType: "audio/mpeg", buffer: fs.readFileSync("public/pixel-meadow.mp3"),
  });
  await expect(app.getByRole("heading", { name: "test.mp3" })).toBeVisible();
  await expect(audio).toHaveJSProperty("paused", true);
  await app.getByRole("button", { name: "Play", exact: true }).click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.2);
  await app.getByLabel("Next track").click();
  await expect(app.getByRole("heading", { name: "Sunset Loop" })).toBeVisible();
  await expect(audio).toHaveJSProperty("paused", false);
  await app.getByLabel("Close Music Player").click();
  await mini.getByLabel("Close music player").click();
  await expect(audio).toHaveJSProperty("paused", true);
});

test("cycles through all built-in tracks and plays a playlist selection", async ({ page }) => {
  const mini = page.locator(".retro-music-mini");
  const audio = page.locator("audio.audio-engine");
  const expectPlaying = async (name: string) => {
    await expect(audio).toHaveAttribute("aria-label", name);
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) =>
      !a.paused && !a.error && a.duration > 35 && a.currentTime > .15
    )).toBe(true);
  };

  await mini.getByRole("button", { name: "Play", exact: true }).click();
  await expectPlaying("Sunset Loop");
  await mini.getByLabel("Next track").click();
  await expectPlaying("Arcade Rush");
  await mini.getByLabel("Previous track").click();
  await expectPlaying("Sunset Loop");
  const cycle = ["Arcade Rush", "Moonlit Keys", "Monsoon Chai", "Neon Drift", "Sunday Stroll", "Sunset Loop"];
  for (const title of cycle) {
    await audio.evaluate((a: HTMLAudioElement) => { a.currentTime = a.duration - .25; });
    await expectPlaying(title);
  }

  await openFromLauncher(page, "Music Player");
  const app = page.getByRole("region", { name: "Music Player", exact: true });
  await expect(app.getByRole("listitem")).toHaveCount(cycle.length);
  await app.getByRole("button", { name: /Moonlit Keys/ }).click();
  await expectPlaying("Moonlit Keys");
  await expect(app.getByRole("heading", { name: "Moonlit Keys" })).toBeVisible();
});

test("fits the music controls inside the desktop player", async ({ page }) => {
  const player = page.locator(".retro-music-mini");
  for (const width of [1254, 1024, 900, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 650 });
    await expect(player.getByLabel("Play", { exact: true })).toBeVisible();
    expect(await player.evaluate((el) => {
      const outer = el.getBoundingClientRect();
      return [...el.querySelectorAll("input, button")].every((child) => {
        const rect = child.getBoundingClientRect();
        return !rect.width || (rect.left >= outer.left && rect.right <= outer.right &&
          rect.top >= outer.top && rect.bottom <= outer.bottom);
      });
    }), `controls at ${width}px`).toBe(true);
  }
  await player.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.locator("audio.audio-engine")).toHaveJSProperty("paused", false);
});

test("persists Notes locally and keeps the drawing board controls available", async ({ page }) => {
  await openFromLauncher(page, "Notes");
  await page.getByRole("button", { name: "New note" }).click();
  const note = page.getByRole("textbox", { name: "Edit sticky note" });
  await note.fill("Practice the window reducer trace");
  await page.reload();
  await dismissIntro(page);
  await openFromLauncher(page, "Notes");
  await expect(page.getByRole("textbox", { name: "Edit sticky note" })).toHaveValue("Practice the window reducer trace");

  await page.getByRole("button", { name: `Close Notes` }).click();
  await openFromLauncher(page, "Whiteboard");
  const board = page.getByRole("region", { name: "Whiteboard", exact: true });
  await expect(board.getByRole("button", { name: "Undo" })).toBeDisabled();
  await expect(board.getByRole("button", { name: "Redo" })).toBeDisabled();
  await expect(board.getByRole("button", { name: "PNG" })).toBeEnabled();
  const canvas = board.locator("canvas");
  const rect = await canvas.boundingBox();
  expect(rect).not.toBeNull();
  if (rect) {
    await page.mouse.move(rect.x + 30, rect.y + 30);
    await page.mouse.down();
    await page.mouse.move(rect.x + 130, rect.y + 85, { steps: 5 });
    await page.mouse.up();
    await expect(board.getByRole("button", { name: "Undo" })).toBeEnabled();
  }
});

test("keeps About Me above desktop controls on short screens and after resize", async ({ page }) => {
  await page.setViewportSize({ width: 1120, height: 550 });
  await openFromLauncher(page, "About Me");
  const app = page.getByRole("region", { name: "About Me", exact: true });
  for (const [width, height] of [[1120, 550], [768, 1024], [390, 844], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => app.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const bar = document.querySelector(".retro-system-bar")!.getBoundingClientRect();
      return rect.top === bar.bottom && rect.bottom === innerHeight &&
        rect.left === 0 && rect.right === innerWidth &&
        [20, innerWidth / 2, innerWidth - 20].every((x) =>
          element.contains(document.elementFromPoint(x, innerHeight - 30)));
    })).toBe(true);
    const content = app.locator(".window-content");
    await content.evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await expect(app.getByRole("button", { name: "Postman" })).toBeInViewport();
  }
});

test("snaps a restored window to the top and toggles size on double-click", async ({ page }) => {
  await openFromLauncher(page, "About Me");
  const app = page.getByRole("region", { name: "About Me", exact: true });
  await app.getByRole("button", { name: "Restore About Me" }).click();
  const bar = app.locator(".window-titlebar");
  await expect(app).not.toHaveClass(/window-maximized/);
  await expect(app).toHaveCSS("width", "820px");
  const rect = (await bar.boundingBox())!;
  await page.mouse.move(rect.x + 180, rect.y + 20);
  await page.mouse.down();
  await page.mouse.move(rect.x + 180, 45, { steps: 5 });
  await page.mouse.up();
  await expect(app).toHaveClass(/window-maximized/);
  await bar.dblclick();
  await expect(app).not.toHaveClass(/window-maximized/);
  await bar.dblclick();
  await expect(app).toHaveClass(/window-maximized/);
});

test("minimizes, restores, maximizes, and closes windows", async ({ page }) => {
  await openFromLauncher(page, "Projects");
  const app = page.getByRole("region", { name: "Projects", exact: true });
  await expect(app).toHaveClass(/window-maximized/);
  await page.getByRole("button", { name: "Restore Projects" }).click();
  await expect(app).not.toHaveClass(/window-maximized/);
  await page.getByRole("button", { name: "Maximize Projects" }).click();
  await expect(app).toHaveClass(/window-maximized/);
  await page.getByRole("button", { name: "Restore Projects" }).click();
  await page.getByRole("button", { name: "Minimize Projects" }).click();
  await expect(app).toBeHidden();
  await page.getByRole("navigation", { name: "Window taskbar" }).getByRole("button", { name: "Projects", exact: true }).click();
  await expect(app).toBeVisible();
  await page.getByRole("button", { name: "Close Projects" }).click();
  await expect(app).toBeHidden();
});

test("serves the real resume PDF from the printable resume route", async ({ page }) => {
  await page.goto("/resume");
  await expect(page.getByRole("heading", { name: "Ayush Verma", exact: true })).toBeVisible();
  const response = await page.request.get("/resume.pdf");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("shows a visible fallback when clipboard copy is denied", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("permission denied")) } });
  });
  await openFromLauncher(page, "Contact");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByText("Copy is unavailable. Select this address and copy it:", { exact: false })).toBeVisible();
  await expect(page.getByRole("status").getByText("ayush.verma2_cs23@gla.ac.in", { exact: true })).toBeVisible();
});

test("reflows across all nine required viewport sizes without horizontal overflow", async ({ page }) => {
  const sizes = [
    [320, 568], [360, 800], [390, 844], [430, 932], [768, 1024],
    [1024, 768], [1366, 768], [1440, 900], [1920, 1080],
  ];
  const screenshotDir = "visual-qa/ayushos-2.0";
  fs.mkdirSync(screenshotDir, { recursive: true });
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".desktop-grid-scroll")).toBeVisible();
    const measurements = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      shell: document.querySelector(".retro-shell")?.getBoundingClientRect().width ?? 0,
    }));
    expect(measurements.document, `document overflow at ${width}x${height}`).toBeLessThanOrEqual(width);
    expect(measurements.body, `body overflow at ${width}x${height}`).toBeLessThanOrEqual(width);
    expect(measurements.shell, `desktop shell width at ${width}x${height}`).toBeLessThanOrEqual(width + 1);
    await page.screenshot({ path: `${screenshotDir}/${width}x${height}.png` });
  }
  expect(pageErrors, "browser page errors during viewport checks").toEqual([]);
});

test("reflows the accessible portfolio at 200 percent CSS zoom", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 450 });
  await page.evaluate(() => { document.documentElement.style.zoom = "200%"; });
  await expect(page.getByRole("button", { name: "Open AyushOS app launcher" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow, "horizontal overflow at 200 percent CSS zoom").toBe(false);
});
