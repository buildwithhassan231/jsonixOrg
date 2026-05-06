export default function sitemap() {
  const baseUrl = "https://Jsonix.dev";

  const routes = [
    "/formatter",
    "/validator",
    "/minifier",
    "/diff",
    "/json-to-csv",
    "/csv-to-json",
    "/json-to-yaml",
    "/yaml-to-json",
    "/tree-view",
    "/about",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "/formatter" ? 1.0 : 0.8,
  }));
}
