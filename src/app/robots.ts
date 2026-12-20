import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/flips", "/syndicates", "/ducats", "/relics", "/mods", "/alerts"],
        disallow: [
          "/items/",
          "/api/",
          "/auth/",
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/watchlist",
          "/status",
        ],
      },
    ],
  };
}
