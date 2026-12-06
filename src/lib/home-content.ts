// The home page's crawlable copy: the visible About, How it works and FAQ sections, the FAQPage
// JSON-LD and llms-full.txt all read from here, so the three can never say different things.
// Every claim is backed by the code; the comment on each names where, and home-content.test.ts
// checks each one against that code.

export const ABOUT: string[] = [
  // Tracks and lengths: data/*.json track.name and track.km; within 3%: data/data.test.ts.
  // Cars: engine/cars.ts CAR_IDS. Cameras: engine/prefs.ts View. Input: engine/input.ts, engine/pad.ts.
  "Drive is a racing game that runs in your browser, with no account and nothing to install. It " +
    "rebuilds three real circuits, Spa-Francorchamps (7.0 km), Sebring (6.0 km) and Fuji Speedway (4.6 km), " +
    "and lets you drive them in a GT3 car or an F1 car, from a chase camera or the cockpit, on a " +
    "keyboard or a phone's touch screen.",
  // Sources: ui/credit.tsx. Models: tools/build-models.mjs (no textures, no brand names).
  "Each track is traced from its OpenStreetMap centreline, within 3% of the official length, and " +
    "laid on real survey ground heights from the Service public de Wallonie at Spa, GSI Japan at " +
    "Fuji and USGS 3DEP at Sebring. The woods, fields, buildings and roads around it come from " +
    "OpenStreetMap too, and the distant skyline from Terrain Tiles. The cars, trees and trackside " +
    "objects are 3D models generated in code, with no textures and no manufacturer, team or sponsor names.",
];

export const HOW_IT_WORKS: { title: string; body: string }[] = [
  {
    title: "Pick a circuit and a car",
    // ui/controls.tsx pickers; engine/mini.ts (idle miniature and autopilot); engine/cars.ts power,
    // aero and brakeMax (the hardest deceleration each car can brake at).
    body:
      "Choose Spa, Sebring or Fuji, then the GT3 car or the F1 car. Until you drive, the page shows " +
      "the whole lap as a miniature with a car running it. The F1 car has nearly four times the power " +
      "and far more downforce, and brakes more than twice as hard.",
  },
  {
    title: "Choose a look",
    // ui/controls.tsx LOOK_LABELS; engine/detailed.ts loads the models and falls back to Low poly.
    body:
      "Low poly builds the world from simple shapes as it loads. Detailed also fetches the car, tree " +
      "and trackside models; if they cannot load, the game carries on in Low poly.",
  },
  {
    title: "Drive on a keyboard",
    // engine/input.ts readKey.
    body:
      "Press Drive, then use W, A, S and D or the arrow keys. R puts the car back on the track, C " +
      "switches between the chase and cockpit cameras, and Esc returns to the miniature.",
  },
  {
    title: "Drive on a phone",
    // engine/pad.ts padKeys; ui/pad.tsx (Brake pedal, Touch and Tilt when DeviceOrientationEvent
    // exists, View, Exit); racing-hero.tsx shows the pad on any device without a fine hovering pointer.
    body:
      "On a phone or tablet the throttle is automatic: hold the left or right half of the screen to " +
      "steer, and hold both halves or the Brake pedal to slow down. Where the browser reports the " +
      "phone's tilt, you can switch from Touch to Tilt and steer by tilting it.",
  },
  {
    title: "Chase your best lap",
    // engine/laps.ts (sector splits, the ghost, "the ghost is you now"); bestKey per track and car.
    body:
      "Every lap and its sector splits are timed against a ghost car. Beat it and your lap becomes " +
      "the new ghost, saved as your best for that circuit and car.",
  },
];

export type FaqItem = { question: string; answer: string };

export const FAQ: FaqItem[] = [
  {
    question: "Do I need an account or to install anything?",
    // No auth dependency and no route that takes a body (src/app); prefs.ts and engine.ts use localStorage.
    answer:
      "No. Drive runs in the browser with no account and no sign-up. Your settings and best laps are " +
      "kept in this browser's local storage, not on a server.",
  },
  {
    question: "What do I need to play?",
    // scene-guard.tsx hasWebGL2; the fallback text in src/app/drive-stage.tsx.
    answer:
      "A browser with WebGL 2, such as a current Chrome, Edge, Firefox or Safari, with hardware " +
      "acceleration on. Without WebGL 2 the page says so instead of loading the game.",
  },
  {
    question: "Can I use a gamepad or a steering wheel?",
    // No Gamepad API anywhere in src; input.ts and pad.ts are the only inputs.
    answer:
      "No. Drive reads the keyboard on a computer and touch or tilt on a phone; there is no gamepad " +
      "or wheel support.",
  },
  {
    question: "How close are the circuits to the real ones?",
    // data.test.ts (length within 3%); track.km; the ground grids and credit.tsx sources.
    answer:
      "Each track follows its OpenStreetMap centreline, within 3% of the official length, and real " +
      "survey ground heights, so the climbs and dips are where they are on the real circuit. The " +
      "surrounding woods, buildings and roads come from the same map data.",
  },
  {
    question: "Where are my best laps saved?",
    // engine/laps.ts bestKey (hero-best-lap-v3:<track>:<car>), written to localStorage in engine.ts.
    answer:
      "In this browser's local storage, one for each circuit and car. They stay on this device, and " +
      "clearing the site's data in your browser removes them.",
  },
];
