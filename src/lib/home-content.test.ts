import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ABOUT, FAQ, HOW_IT_WORKS } from "@/lib/home-content";
import { loadTrackData } from "@/components/hero/racing/data";
import { TRACK_IDS } from "@/components/hero/racing/data/types";
import { CARS, CAR_IDS } from "@/components/hero/racing/engine/cars";
import { readKey } from "@/components/hero/racing/engine/input";
import { bestKey } from "@/components/hero/racing/engine/laps";
import { padKeys } from "@/components/hero/racing/engine/pad";
import { PREF_KEYS } from "@/components/hero/racing/engine/prefs";

// Edge 3: every factual claim in the home copy is backed by the code. Each test reads the code the
// claim rests on and the sentence that makes it, so a change to either fails here.
const copy = [...ABOUT, ...HOW_IT_WORKS.flatMap((s) => [s.title, s.body]), ...FAQ.flatMap((f) => [f.question, f.answer])].join(" ");
const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const body = { closest: () => null };

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

describe("the home copy's claims", () => {
  it("names the three circuits with their traced lengths, within 3% of the official ones", async () => {
    expect([...TRACK_IDS]).toEqual(["spa", "sebring", "fuji"]);
    for (const id of TRACK_IDS) {
      const { track } = await loadTrackData(id);
      expect(copy).toContain(`${track.name} (${parseFloat(track.km).toFixed(1)} km)`);
      expect(Math.abs(track.len - parseFloat(track.km) * 1000) / track.len).toBeLessThan(0.03);
    }
    expect(copy).toContain("within 3% of the official length");
  });

  it("offers a GT3 car and an F1 car, the F1 car with nearly four times the power and more than twice the braking", () => {
    expect([...CAR_IDS]).toEqual(["gt3", "f1"]);
    const power = CARS.f1.power / CARS.gt3.power, brake = CARS.f1.brakeMax / CARS.gt3.brakeMax;
    expect(power).toBeGreaterThan(3.5);
    expect(power).toBeLessThan(4);
    expect(brake).toBeGreaterThan(2);
    expect(CARS.f1.aero).toBeGreaterThan(CARS.gt3.aero);
    expect(copy).toContain("nearly four times the power");
    expect(copy).toContain("more than twice as hard");
  });

  it("drives on W, A, S, D or the arrows, with R, C and Esc, as the copy says", () => {
    for (const k of ["w", "a", "s", "d"]) expect(readKey({ key: k, type: "keydown", target: body }, { driving: true })).toMatchObject({ key: k });
    for (const k of ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"]) expect(readKey({ key: k, type: "keydown", target: body }, { driving: true })).toHaveProperty("key");
    expect(readKey({ key: "r", type: "keydown", target: body }, { driving: true })).toEqual({ action: "respawn" });
    expect(readKey({ key: "c", type: "keydown", target: body }, { driving: true })).toEqual({ action: "view" });
    expect(readKey({ key: "Escape", type: "keydown", target: body }, { driving: true })).toEqual({ action: "exit" });
    for (const phrase of ["W, A, S and D or the arrow keys", "R puts the car back on the track", "C switches between the chase and cockpit cameras", "Esc"]) expect(copy).toContain(phrase);
  });

  it("on a phone: automatic throttle, a half of the screen steers, both halves or Brake slow; Tilt steers", () => {
    expect(padKeys("touch", [], null)).toMatchObject({ w: true, s: false });
    expect(padKeys("touch", ["l"], null)).toMatchObject({ w: true, a: true, d: false });
    expect(padKeys("touch", ["l", "r"], null)).toMatchObject({ w: false, s: true });
    expect(padKeys("touch", ["b"], null)).toMatchObject({ s: true });
    expect(padKeys("tilt", [], 0.4)).toMatchObject({ w: true, steer: 0.4 });
    expect(padKeys("tilt", ["l"], 0.4)).toMatchObject({ s: true });
    for (const phrase of ["throttle is automatic", "hold the left or right half of the screen to steer", "hold both halves or the Brake pedal", "switch from Touch to Tilt"]) expect(copy).toContain(phrase);
  });

  it("has no gamepad or wheel support, as the FAQ says", () => {
    const offenders = sourceFiles(path.join(root, "src")).filter((f) => /getGamepads|gamepadconnected/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
    expect(copy).toContain("there is no gamepad or wheel support");
  });

  it("keeps settings and one best lap per circuit and car in the browser's local storage", () => {
    expect(bestKey("spa", "gt3")).toBe("hero-best-lap-v3:spa:gt3");
    expect(Object.keys(PREF_KEYS).sort()).toEqual(["carId", "look", "steer", "trackId", "view"]);
    expect(read("src/components/hero/racing/engine/prefs.ts")).toMatch(/localStorage\.setItem/);
    expect(read("src/components/hero/racing/engine/engine.ts")).toMatch(/localStorage\.setItem\(\(inst as [^)]*\)\.store/);
    expect(read("src/components/hero/racing/engine/laps.ts")).toMatch(/the ghost is you now/);
    expect(copy).toContain("local storage");
    expect(copy).toContain("one for each circuit and car");
  });

  it("needs WebGL 2 and says so without it", () => {
    expect(read("src/components/hero/scene-guard.tsx")).toMatch(/getContext\("webgl2"\)/);
    expect(read("src/app/drive-stage.tsx")).toContain("Drive needs WebGL 2.");
    expect(copy).toContain("WebGL 2");
  });

  it("names the data sources the game credits, and models made in code with no brand names", () => {
    const credit = read("src/components/hero/racing/ui/credit.tsx");
    for (const name of ["OpenStreetMap", "Service public de Wallonie", "GSI Japan", "USGS 3DEP", "Terrain Tiles"]) {
      expect(credit).toContain(name);
      expect(copy).toContain(name);
    }
    const models = read("tools/build-models.mjs");
    expect(models).toMatch(/no textures/);
    expect(models).toMatch(/manufacturer's, team's or sponsor's name/);
    expect(copy).toContain("generated in code");
  });

  it("asks for no account: the app has no sign-in, no auth library and no server route that takes a body", () => {
    const deps = Object.keys(JSON.parse(read("package.json")).dependencies as Record<string, string>);
    expect(deps.filter((d) => /^(next-auth|@auth\/|@clerk\/|@supabase\/|firebase|better-auth|iron-session|lucia)/.test(d))).toEqual([]);
    const handlers = sourceFiles(path.join(root, "src/app")).filter((f) => /export (async )?(function|const) (POST|PUT|PATCH|DELETE)\b/.test(readFileSync(f, "utf8")));
    expect(handlers).toEqual([]);
    expect(copy).toContain("no account");
  });
});

describe("the home copy's claims about the scene", () => {
  it("offers the Low poly and Detailed looks, Detailed loading generated models and falling back to Low poly", () => {
    const controls = read("src/components/hero/racing/ui/controls.tsx");
    expect(controls).toContain('{ lowpoly: "Low poly", detailed: "Detailed" }');
    expect(read("src/components/hero/racing/engine/detailed.ts")).toMatch(/the engine then falls back to\s*\n?\s*\*?\s*Low poly/);
    expect(copy).toContain("Low poly");
    expect(copy).toContain("Detailed");
  });

  it("shows the whole lap as a miniature with a car running it until you drive", () => {
    expect(read("src/components/hero/racing/engine/mini.ts")).toMatch(/the whole lap in view, with its autopilot/);
    expect(copy).toContain("the whole lap as a miniature with a car running it");
  });
});
