import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { jsonLdString } from "@/lib/seo-kit";
import { SITE_DESCRIPTION, SITE_URL, gameJsonLd } from "@/lib/site";
import robots from "./robots";
import sitemap from "./sitemap";

// Every page route under src/app, from its page.tsx, so a new page fails the sitemap test until it is listed.
function pageRoutes(dir = import.meta.dirname, route = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isFile()) return e.name === "page.tsx" ? [route || "/"] : [];
    if (!e.isDirectory() || e.name.startsWith("_") || e.name === "api") return [];
    // Route groups, (name), add no segment to the URL.
    const segment = /^\(.*\)$/.test(e.name) ? "" : `/${e.name}`;
    return pageRoutes(path.join(dir, e.name), route + segment);
  });
}

describe("the sitemap", () => {
  const entries = sitemap();

  it("lists every page route, once, as an absolute URL on the site", () => {
    const urls = entries.map((e) => e.url);
    expect([...urls].sort()).toEqual(pageRoutes().map((r) => new URL(r, SITE_URL).href).sort());
    for (const u of urls) expect(u.startsWith(`${SITE_URL}/`)).toBe(true);
  });
});

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

describe("robots", () => {
  const r = robots();
  const groups = [r.rules].flat();

  it("edge 4: allows every crawler and all 11 AI crawlers, each group keeping the disallow list", () => {
    expect(groups.map((g) => g.userAgent)).toEqual(["*", ...AI_BOTS]);
    for (const g of groups) {
      expect(g.allow).toBe("/");
      expect(g.disallow).toEqual(["/indexnow/"]);
    }
  });

  it("points at the sitemap", () => {
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("the JSON-LD", () => {
  it("keeps the game a VideoGame, carrying the same description as the page's meta description", () => {
    expect(gameJsonLd["@type"]).toBe("VideoGame");
    expect(gameJsonLd.description).toBe(SITE_DESCRIPTION);
    expect(SITE_DESCRIPTION.length).toBeGreaterThan(0);
  });

  it("serialises without a raw < so it cannot close its script tag", () => {
    const s = jsonLdString({ name: "</script><b>" });
    expect(s).not.toContain("<");
    expect(JSON.parse(s)).toEqual({ name: "</script><b>" });
  });
});
