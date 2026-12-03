import type { Metadata, Viewport } from "next";
import { hankenGrotesk, manrope } from "@/app/fonts";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, jsonLd, serializeJsonLd } from "@/lib/site";
import "./globals.css";

const ogImage = { url: "/og.jpg", width: 1200, height: 630, alt: "The Spa-Francorchamps miniature, ready to drive" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  // The idle miniature at Spa with the app's name over it (public/og.jpg).
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: [ogImage.url] },
};

export const viewport: Viewport = {
  themeColor: "#0b0e17",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${hankenGrotesk.variable} ${manrope.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
