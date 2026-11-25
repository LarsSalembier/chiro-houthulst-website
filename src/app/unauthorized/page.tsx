import { SignedIn, SignedOut, SignOutButton } from "@clerk/nextjs";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { Home } from "lucide-react";
import BlogTextNoAnimation from "~/components/ui/blog-text-no-animation";

export default function UnauthorizedPage() {
  return (
    <BlogTextNoAnimation className="pt-16">
      <h1>Geen toegang</h1>
      <p>
        Je bent wel ingelogd, maar hebt geen rechten voor Beheer. Vraag een
        beheerder om je de rol <strong>leiding</strong> (alleen lezen) of{" "}
        <strong>admin</strong> te geven.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          as={Link}
          href="/"
          color="primary"
          variant="flat"
          startContent={<Home className="h-4 w-4" />}
          className="w-full sm:w-auto"
        >
          Naar homepage
        </Button>

        <SignedIn>
          <SignOutButton redirectUrl="/">
            <Button
              color="default"
              variant="bordered"
              className="w-full sm:w-auto"
            >
              Uitloggen
            </Button>
          </SignOutButton>
        </SignedIn>

        <SignedOut>
          <Button
            as={Link}
            href="/sign-in"
            color="default"
            variant="bordered"
            className="w-full sm:w-auto"
          >
            Inloggen
          </Button>
        </SignedOut>
      </div>
    </BlogTextNoAnimation>
  );
}
