import { type Metadata } from "next";
import { pageMetadata } from "~/lib/metadata";
import { InsurancePage } from "~/features/insurance/insurance-page";

export const metadata: Metadata = pageMetadata({
  title: "Verzekering",
  description:
    "Hoe leden en leiding van Chiro Sint-Jan Houthulst verzekerd zijn, en wat je doet bij een ongeval.",
  path: "/verzekeringen",
});

export default function Verzekeringen() {
  return <InsurancePage />;
}
