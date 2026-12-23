import { PageEditor } from "~/components/admin/page-editor";
import { SiteFooter } from "~/components/site/site-footer";
import { SiteHeader } from "~/components/site/site-header";
import { InsurancePage } from "~/features/insurance/insurance-page";
import { loadSettingsPage } from "../admin-page";

export const metadata = { title: "Verzekering" };

const FIELDS = [
  "insuranceIntro",
  "insuranceWhen",
  "insuranceSteps",
  "insuranceCoverage",
  "insuranceLinks",
  "medicalCertificateUrl",
] as const;

/** The Verzekering page as visitors see it, with its texts editable. */
export default async function InsuranceEditPage() {
  const { settings, canEdit } = await loadSettingsPage();
  return (
    <PageEditor
      initial={settings}
      fields={FIELDS}
      canEdit={canEdit}
      hint="Klik op een tekst om ze te wijzigen. In de lijsten is elke regel een punt."
    >
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main id="inhoud" tabIndex={-1} className="flex-1">
          <InsurancePage editing={canEdit} />
        </main>
        <SiteFooter />
      </div>
    </PageEditor>
  );
}
