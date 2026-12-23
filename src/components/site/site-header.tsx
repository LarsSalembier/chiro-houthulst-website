import { getFrameSettings } from "~/features/settings/queries";
import { SiteHeaderClient } from "./site-header-client";

/** The site's top bar, with the Facebook and Instagram links from settings. */
export async function SiteHeader() {
  const { facebookUrl, instagramUrl } = await getFrameSettings();
  return (
    <SiteHeaderClient
      socials={{ facebook: facebookUrl, instagram: instagramUrl }}
    />
  );
}
