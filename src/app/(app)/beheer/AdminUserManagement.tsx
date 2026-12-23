"use client";

import { Copy } from "lucide-react";
import { Button, toast } from "@heroui/react";
import { errorToast } from "~/lib/error-toast";

/** People register themselves first (registration link), then get a role here. */
export function CopySignUpLink() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/sign-up`);
      toast.success("Registratielink gekopieerd", {
        description:
          "Wie zich registreert, verschijnt hier. Geef daarna een rol.",
      });
    } catch (error) {
      errorToast("Kopiëren mislukt", () => void copy(), error);
    }
  };
  return (
    <Button variant="secondary" onPress={() => void copy()}>
      <Copy className="size-4" aria-hidden="true" />
      Registratielink kopiëren
    </Button>
  );
}
