import type { MetadataRoute } from "next";
import { RESEARCH_ARTICLES } from "@/constants/research-articles";
import { SERVICES_CATALOG } from "@/constants/services";

const BASE_URL = "https://insightmatrix.online";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/services",
    "/industries",
    "/global-coverage",
    "/panel-book",
    "/about",
    "/contact",
    "/request-feasibility",
    "/research",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
    priority:
      route === "" ? 1 : route === "/request-feasibility" || route === "/services" ? 0.9 : 0.8,
  }));

  const serviceRoutes = SERVICES_CATALOG.map((service) => ({
    url: `${BASE_URL}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const articleRoutes = RESEARCH_ARTICLES.map((article) => ({
    url: `${BASE_URL}/research/${article.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...articleRoutes];
}
