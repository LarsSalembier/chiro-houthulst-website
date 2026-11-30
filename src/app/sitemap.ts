import { type MetadataRoute } from "next";
import { SITE_URL } from "~/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/tentverhuur",
    "/verzekeringen",
    "/privacyverklaring",
    "/cookie-policy",
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
