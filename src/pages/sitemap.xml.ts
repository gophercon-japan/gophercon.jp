import type { APIRoute } from "astro";
import { generateSitemap, type SitemapUrlEntry } from "intlayer";

import { isProd } from "../utils/site";

const pageModules = import.meta.glob("/src/pages/**/*.astro");

const toCanonicalPath = (filePath: string): string => {
  const relative = filePath.replace("/src/pages/[...locale]/", "").replace(/\.astro$/, "");
  return relative === "index" ? "/" : `/${relative.replace(/\/index$/, "")}`;
};

const pathList: SitemapUrlEntry[] = Object.keys(pageModules)
  .filter((filePath) => filePath.includes("/[...locale]/"))
  .map(toCanonicalPath)
  .toSorted()
  .map((path) => ({ path }));

export const GET: APIRoute = async ({ site }) => {
  if (!site || !isProd(site)) {
    return new Response(null, { status: 204 });
  }

  // The `siteUrl` needs to be without trailing slash
  const sitemap = generateSitemap(pathList, { siteUrl: site.href.replace(/\/+$/, "") });

  const regulationUrl = new URL("/regulation", site).href;
  const withRegulation = sitemap.replace(
    "</urlset>",
    `<url><loc>${regulationUrl}</loc></url></urlset>`,
  );

  return new Response(withRegulation, {
    headers: { "Content-Type": "application/xml" },
  });
};
