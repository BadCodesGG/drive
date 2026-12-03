import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_DESCRIPTION, SITE_URL, jsonLd, serializeJsonLd } from "@/lib/site";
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

describe("robots", () => {
  const r = robots();

  it("allows every crawler everywhere and points at the sitemap", () => {
    expect(r.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("the JSON-LD", () => {
  it("describes the site as a browser racing game by BadCodes", () => {
    expect(jsonLd).toMatchObject({
      "@context": "https://schema.org",
      "@type": "VideoGame",
      name: "Drive",
      url: `${SITE_URL}/`,
      applicationCategory: "Game",
      operatingSystem: "Any (web browser)",
      genre: "Racing",
      gamePlatform: "Web browser",
      author: { "@type": "Organization", name: "BadCodes", url: "https://badcodes.dev" },
    });
  });

  it("carries the same description as the page's meta description", () => {
    expect(jsonLd.description).toBe(SITE_DESCRIPTION);
    expect(SITE_DESCRIPTION.length).toBeGreaterThan(0);
  });

  it("serialises without a raw < so it cannot close its script tag", () => {
    const s = serializeJsonLd({ name: "</script><b>" });
    expect(s).not.toContain("<");
    expect(JSON.parse(s)).toEqual({ name: "</script><b>" });
  });
});
