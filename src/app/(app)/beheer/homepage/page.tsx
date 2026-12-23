import { SiteFooter } from "~/components/site/site-footer";
import { SiteHeader } from "~/components/site/site-header";
import { HomePage } from "~/features/home/home-page";
import { loadSettingsPage } from "../admin-page";
import { PageEditor } from "~/components/admin/page-editor";

const FIELDS = [
  "heroLead",
  "heroHighlight",
  "heroTail",
  "heroBody",
  "heroPhoto",
  "heroPhotoAlt",
  "sundayTitle",
  "sundayText",
  "sundayPhoto",
  "sundayPhotoAlt",
  "campTitle",
  "campText",
  "campPhoto",
  "campPhotoAlt",
  "knowSignUp",
  "knowUniform",
  "knowInsurance",
  "tentsTitle",
  "tentsText",
  "tentsPhoto",
  "tentsPhotoAlt",
  "contactIntro",
  "brandColor",
] as const;

export const metadata = { title: "Homepage" };

/** The homepage as visitors see it, with its texts and photos editable. */
export default async function HomepageEditPage() {
  const { settings, canEdit } = await loadSettingsPage();
  return (
    <PageEditor
      initial={settings}
      fields={FIELDS}
      canEdit={canEdit}
      hint="Klik op een tekst of foto om ze te wijzigen. De bol rechtsboven kiest de themakleur."
    >
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main id="inhoud" tabIndex={-1} className="flex-1">
          <HomePage />
        </main>
        <SiteFooter />
      </div>
    </PageEditor>
  );
}
