/** The production origin, with no trailing slash. metadataBase, the sitemap, robots and the JSON-LD all read it. */
export const SITE_URL = "https://drive.badcodes.dev";

export const SITE_NAME = "Drive";
export const SITE_AUTHOR = { name: "BadCodes", url: "https://badcodes.dev" };
export const SITE_TITLE = "Drive · Spa, Sebring and Fuji in a GT3 or F1";
export const SITE_DESCRIPTION =
  "Drive Spa, Sebring and Fuji at true scale in a GT3 car or an F1 car, in your browser. Chase or cockpit camera, on a keyboard or a touch screen.";

/** schema.org data for the root layout: the site is a racing game that runs in the browser. */
export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  // An organization: NOTICE treats BadCodes as a brand (its name, logo and wordmark).
  author: { "@type": "Organization", ...SITE_AUTHOR },
  applicationCategory: "Game",
  operatingSystem: "Any (web browser)",
  genre: "Racing",
  gamePlatform: "Web browser",
};

/** JSON for a script tag: every < is escaped, so no value can close the tag early. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
