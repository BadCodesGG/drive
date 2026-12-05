import { afterEach, describe, expect, it, vi } from "vitest";
import { FAQ, HOW_IT_WORKS } from "@/lib/home-content";
import { llmsFull, llmsIndex } from "@/lib/llms-content";
import { GET as indexNowKey } from "./indexnow/[key]/route";
import { GET as llmsFullRoute } from "./llms-full.txt/route";
import { GET as llmsRoute } from "./llms.txt/route";

const KEY = "0123456789abcdef0123456789abcdef";
const ctx = (key: string) => ({ params: Promise.resolve({ key }) });
const req = new Request("http://localhost/");

describe("the IndexNow key route", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("edge 6: serves the key at its own path only, and is a 404 for any other key", async () => {
    vi.stubEnv("INDEXNOW_KEY", KEY);
    expect((await indexNowKey(req, ctx("not-the-key-at-all"))).status).toBe(404);
    const ok = await indexNowKey(req, ctx(KEY));
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(KEY);
  });

  it("edge 6: is a 404 while INDEXNOW_KEY is unset or empty", async () => {
    vi.stubEnv("INDEXNOW_KEY", undefined);
    expect((await indexNowKey(req, ctx(KEY))).status).toBe(404);
    vi.stubEnv("INDEXNOW_KEY", "");
    expect((await indexNowKey(req, ctx(""))).status).toBe(404);
  });
});

describe("llms.txt and llms-full.txt", () => {
  it("follow llmstxt.org: the site's name, a summary, and the full text linked from the index", () => {
    const index = llmsIndex();
    expect(index.startsWith("# Drive\n\n> ")).toBe(true);
    expect(index).toContain("(https://drive.badcodes.dev/llms-full.txt)");
    expect(index).toContain("(https://badcodes.dev)");
  });

  it("carry the page's How it works and FAQ, word for word", () => {
    const full = llmsFull();
    expect(full.startsWith("# Drive\n\n> ")).toBe(true);
    for (const step of HOW_IT_WORKS) expect(full).toContain(step.body);
    for (const { question, answer } of FAQ) {
      expect(full).toContain(`### ${question}`);
      expect(full).toContain(answer);
    }
    expect(bothFiles()).not.toMatch(/\u2014/);
  });

  it("are served as text/plain by their own routes", async () => {
    for (const [route, build] of [[llmsRoute, llmsIndex], [llmsFullRoute, llmsFull]] as const) {
      const res = await route();
      expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
      expect(await res.text()).toBe(build());
    }
  });
});

function bothFiles(): string {
  return llmsIndex() + llmsFull();
}
