import { type Metadata } from "next";
import { InsurancePage } from "~/features/insurance/insurance-page";

export const metadata: Metadata = {
  title: "Verzekering",
  description:
    "Leden en leiding van Chiro Sint-Jan Houthulst zijn verzekerd tijdens elke activiteit en onderweg. Zo ben je verzekerd en dit doe je bij een ongeval.",
};

export default function Verzekeringen() {
  return <InsurancePage />;
}
