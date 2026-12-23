import { JsonLd } from "~/components/site/json-ld";
import { HomePage } from "~/features/home/home-page";
import { getSiteSettings } from "~/features/settings/queries";
import { organizationData, websiteData } from "~/lib/structured-data";

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;

export default async function Home() {
  const settings = await getSiteSettings();
  return (
    <>
      <JsonLd data={organizationData(settings)} />
      <JsonLd data={websiteData()} />
      <HomePage />
    </>
  );
}
