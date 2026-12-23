import { ButtonLink } from "~/components/site/button-link";
import { StatusPage } from "~/components/site/status-page";

export default function BeheerNotFound() {
  return (
    <StatusPage
      lead="Dit bestaat niet"
      highlight="(meer)"
      actions={<ButtonLink href="/beheer">Naar het overzicht</ButtonLink>}
    >
      <p>Misschien heeft iemand het net verwijderd, of klopt de link niet.</p>
    </StatusPage>
  );
}
