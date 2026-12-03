"use client";

import dynamic from "next/dynamic";
import { usePageEdit } from "~/components/edit/editable";

/** Loaded only while editing, so visitors don't download the uploader. */
const CertificateField = dynamic(() =>
  import("~/components/admin/certificate-field").then(
    (m) => m.CertificateField,
  ),
);

/** While editing Verzekering: upload a new getuigschrift (PDF). */
export function EditCertificate() {
  const edit = usePageEdit();
  if (!edit) return null;
  return (
    <div className="w-full">
      <CertificateField
        value={String(edit.draft.medicalCertificateUrl ?? "")}
        onChange={(url) => edit.set("medicalCertificateUrl", url)}
        disabled={false}
      />
    </div>
  );
}
