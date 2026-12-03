import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Every page route of the app. The app has one page; seo.test.ts fails if a new page.tsx is not listed here. */
const ROUTES = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({ url: new URL(route, SITE_URL).href }));
}
