import { faqPage, graph, siteNode, webApplication, type JsonLdNode } from "@/lib/seo-kit";
import { FAQ } from "@/lib/home-content";

/** The production origin, with no trailing slash. metadataBase, the sitemap, robots and the JSON-LD all read it. */
export const SITE_URL = "https://drive.badcodes.dev";

export const SITE_NAME = "Drive";
export const SITE_TITLE = "Drive · Spa, Sebring and Fuji in a GT3 or F1";
export const SITE_DESCRIPTION =
  "Drive Spa, Sebring and Fuji at true scale in a GT3 car or an F1 car, in your browser. Chase or cockpit camera, on a keyboard or a touch screen.";

/**
 * The game: a VideoGame (its type since the first release), built on the kit's app node so it sits
 * in the drive.badcodes.dev WebSite and is authored by the badcodes.dev Person.
 */
export const gameJsonLd: JsonLdNode = {
  ...webApplication({
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    applicationCategory: "Game",
    operatingSystem: "Any (web browser)",
    genre: "Racing",
    gamePlatform: "Web browser",
    image: `${SITE_URL}/og.jpg`,
  }),
  "@type": "VideoGame",
};

/**
 * The home page's graph: the drive.badcodes.dev WebSite (part of badcodes.dev, authored by its
 * Person; both ids are defined on badcodes.dev), the game in it, and the FAQ the page shows. Printed
 * by the home page only, so no other route (the 404 included) carries the FAQ.
 */
export const homeJsonLd = graph(siteNode({ url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION }), gameJsonLd, faqPage(FAQ));
