import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n/routing";

const STATIC_ROUTES = [
  "",
  "/map",
  "/packages",
  "/adventure",
  "/build-your-trip",
  "/rentals",
  "/fleet",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    const enUrl = `${SITE_URL}${route || "/"}`;
    const deUrl = `${SITE_URL}/de${route}`;
    const ruUrl = `${SITE_URL}/ru${route}`;
    const siUrl = `${SITE_URL}/si${route}`;

    const alternates = {
      languages: {
        en: enUrl,
        de: deUrl,
        ru: ruUrl,
        si: siUrl,
      },
    };

    entries.push(
      {
        url: enUrl,
        lastModified: new Date(),
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1.0 : 0.8,
        alternates,
      },
      {
        url: deUrl,
        lastModified: new Date(),
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 0.95 : 0.75,
        alternates,
      },
      {
        url: ruUrl,
        lastModified: new Date(),
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 0.95 : 0.75,
        alternates,
      },
      {
        url: siUrl,
        lastModified: new Date(),
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 0.95 : 0.75,
        alternates,
      },
    );
  }

  return entries;
}
