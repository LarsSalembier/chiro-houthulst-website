import { toast } from "@heroui/react";
import { actionErrorKind } from "./action-error";
import { checkServices } from "./service-status";

/** The bit of Clerk's browser SDK used here (it sets `window.Clerk`). */
type ClerkGlobal = {
  session: unknown;
  openSignIn: (options?: Record<string, unknown>) => void;
  closeSignIn: () => void;
  addListener: (listener: (state: { session?: unknown }) => void) => () => void;
};
const clerk = () => (globalThis as { Clerk?: ClerkGlobal }).Clerk ?? undefined;

type Message = {
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
};

/**
 * Log in again in a window over the page, so what someone typed stays; once
 * the session is back, the failed save runs again by itself.
 */
function signInAndRetry(retry?: () => unknown) {
  const c = clerk();
  if (!c) {
    window.open("/sign-in", "_blank", "noopener");
    return;
  }
  const stop = c.addListener(({ session }) => {
    if (!session) return;
    stop();
    c.closeSignIn();
    if (retry) void retry();
  });
  c.openSignIn();
}

/** What to say, from what's known about the failure. */
async function describe(
  description: string,
  retry: (() => unknown) | undefined,
  error: unknown,
): Promise<Message> {
  const again = retry
    ? { label: "Opnieuw proberen", onPress: () => void retry() }
    : undefined;
  const reload = {
    label: "Nieuwste versie laden",
    onPress: () => window.location.reload(),
  };
  const offline: Message = {
    title: "Geen internet",
    description:
      "Je bent offline, dus dit is nog niet opgeslagen. Probeer opnieuw zodra je weer verbinding hebt.",
    action: again,
  };
  const signedOut: Message = {
    title: "Je bent uitgelogd",
    description:
      "Log opnieuw in: wat je aanpaste blijft staan en wordt daarna opgeslagen.",
    action: { label: "Opnieuw inloggen", onPress: () => signInAndRetry(retry) },
  };

  switch (actionErrorKind(error)) {
    case "signed-out":
      return signedOut;
    case "forbidden":
      return {
        title: "Geen toegang",
        description:
          "Dit mag je niet (meer) aanpassen. Vraag het aan de hoofdleiding als dat niet klopt.",
      };
    case "conflict":
      return {
        title: "Intussen aangepast",
        description:
          "Iemand anders heeft dit net gewijzigd. Jouw versie is niet opgeslagen: laad de nieuwste en pas het daarin opnieuw aan.",
        action: reload,
      };
    case "unavailable":
      return {
        title: "Database niet bereikbaar",
        description:
          "Dit is nog niet opgeslagen. De database reageert even niet; probeer het zo meteen opnieuw.",
        action: again,
      };
  }

  // Unclear: no internet, or which service is down?
  if (!navigator.onLine) return offline;
  if (clerk() && !clerk()!.session) return signedOut;
  const status = await checkServices();
  if (!status) return offline;
  if (status.database === "down") {
    return {
      title: "Database niet bereikbaar",
      description:
        "Dit is nog niet opgeslagen. De database reageert even niet; probeer het zo meteen opnieuw.",
      action: again,
    };
  }
  if (status.login === "down") {
    return {
      title: "Inloggen lukt even niet",
      description:
        "Het inlogsysteem (Clerk) reageert even niet, dus dit is nog niet opgeslagen. Probeer het zo meteen opnieuw.",
      action: again,
    };
  }
  return { title: "Fout", description, action: again };
}

/**
 * Error toast that stays until dismissed and says what went wrong, with
 * what to do about it: try again, log in again, or load the newest version.
 * A failed save never silently disappears.
 *
 * @param description Shown when nothing more specific is known.
 * @param error The caught error, to tell those cases apart.
 */
export function errorToast(
  description: string,
  /** Run the failed thing again; none when that's not possible (uploads). */
  retry: (() => unknown) | undefined,
  error?: unknown,
) {
  void describe(description, retry, error).then((message) => {
    const id = toast.danger(message.title, {
      description: message.description,
      timeout: 0,
      ...(message.action && {
        actionProps: {
          children: message.action.label,
          onPress: () => {
            toast.close(id);
            message.action!.onPress();
          },
        },
      }),
    });
  });
}
