import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ABOUT, FAQ, HOW_IT_WORKS } from "@/lib/home-content";
import { SITE_URL } from "@/lib/site";
import Home from "./page";

// The home page as the server sends it: the stage renders its title and empty layers, the game itself
// mounts only in the browser.
const html = renderToStaticMarkup(<Home />);

/** Markup to plain text: scripts dropped, tags dropped, React's entities decoded, whitespace collapsed. */
function text(markup: string): string {
  return markup
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

type Node = Record<string, unknown>;

function jsonLdNodes(): Node[] {
  const nodes: Node[] = [];
  for (const [, body] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(body) as Node & { "@graph"?: Node[] };
    nodes.push(...(data["@graph"] ?? [data]));
  }
  return nodes;
}

const visible = text(html);

describe("the home page's server HTML", () => {
  it("edge 1: has exactly one <h1>, the visible title", () => {
    expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
    expect(html).toMatch(/<h1 [^>]*>Drive<\/h1>/);
  });

  it("edge 2: carries an FAQPage whose entries equal the visible FAQ, question for question", () => {
    const faq = jsonLdNodes().find((n) => n["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] } | undefined;
    expect(faq, "no FAQPage node").toBeDefined();
    expect(FAQ.length).toBeGreaterThanOrEqual(4);
    expect(FAQ.length).toBeLessThanOrEqual(6);
    expect(faq!.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(FAQ.map((f) => [f.question, f.answer]));
    for (const f of FAQ) {
      expect(visible).toContain(f.question);
      expect(visible).toContain(f.answer);
    }
  });

  it("shows the About and How it works copy, at least 300 words in all", () => {
    expect(ABOUT.length).toBeGreaterThan(0);
    expect(HOW_IT_WORKS.length).toBeGreaterThan(0);
    for (const p of ABOUT) expect(visible).toContain(p);
    for (const step of HOW_IT_WORKS) {
      expect(visible).toContain(step.title);
      expect(visible).toContain(step.body);
    }
    expect(visible.split(" ").filter((w) => /[A-Za-z0-9]/.test(w)).length).toBeGreaterThanOrEqual(300);
  });

  it("keeps the copy outside the stage, so the game's fade and inert never reach it, and the stage first", () => {
    const stageEnd = html.indexOf("</section>", html.indexOf("data-hero-ui"));
    const about = html.indexOf('id="about"');
    expect(stageEnd).toBeGreaterThan(0);
    expect(about).toBeGreaterThan(stageEnd);
    expect(html).toMatch(/data-home-copy/);
  });

  it("links back to badcodes.dev from a Part of badcodes.dev footer link", () => {
    expect(html).toMatch(/<footer[\s\S]*<a [^>]*href="https:\/\/badcodes\.dev"[^>]*>Part of badcodes\.dev<\/a>/);
  });

  it("describes the game as a VideoGame in a WebSite that is part of badcodes.dev and authored by its Person", () => {
    const nodes = jsonLdNodes();
    const site = nodes.find((n) => n["@type"] === "WebSite");
    const game = nodes.find((n) => n["@type"] === "VideoGame");
    expect(site).toMatchObject({ "@id": `${SITE_URL}/#website`, isPartOf: { "@id": "https://badcodes.dev/#website" }, author: { "@id": "https://badcodes.dev/#person" } });
    expect(game).toMatchObject({
      name: "Drive",
      applicationCategory: "Game",
      operatingSystem: "Any (web browser)",
      genre: "Racing",
      gamePlatform: "Web browser",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      author: { "@id": "https://badcodes.dev/#person" },
    });
    expect(nodes.filter((n) => n["@type"] === "VideoGame")).toHaveLength(1);
  });

  it("is the only place JSON-LD is printed: the layout prints none, so the 404 carries no FAQ", () => {
    const layout = readFileSync(path.join(import.meta.dirname, "layout.tsx"), "utf8");
    expect(layout).not.toMatch(/ld\+json|JsonLd/);
  });
});

describe("the copy while driving", () => {
  const css = readFileSync(path.join(import.meta.dirname, "globals.css"), "utf8");

  it("is hidden, and the page cannot scroll, while a drive is under way", () => {
    expect(css).toMatch(/:has\(\[data-hero-driving\]\)[^{]*\[data-home-copy\][^{]*\{[^}]*display:\s*none/);
    expect(css).toMatch(/html:has\(\[data-hero-driving\]\)\s*\{[^}]*overflow:\s*hidden/);
  });

  it("can be scrolled to at rest: the page itself no longer locks scrolling", () => {
    const base = css.match(/html,\s*body\s*\{[^}]*\}/)?.[0] ?? "";
    expect(base).not.toMatch(/overflow:\s*hidden/);
    expect(base).toMatch(/overscroll-behavior:\s*none/);
  });
});
