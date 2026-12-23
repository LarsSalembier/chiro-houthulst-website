/**
 * Failures of a save in Websitebeheer that people can do something about.
 * In production Next.js hides an error's message from the browser but
 * keeps its digest, so the kind travels in the digest.
 */
export type ActionErrorKind =
  /** The session ran out: log in again, the change is still there. */
  | "signed-out"
  /** Signed in, but not (any more) allowed to do this. */
  | "forbidden"
  /** Someone else changed it since it was opened. */
  | "conflict"
  /** The database can't be reached right now. */
  | "unavailable";

const PREFIX = "CHIRO_ACTION:";

export class ActionError extends Error {
  readonly digest: string;
  constructor(readonly kind: ActionErrorKind) {
    super(`Action failed: ${kind}`);
    this.name = "ActionError";
    this.digest = `${PREFIX}${kind}`;
  }
}

/** The kind of a failed action, from the error the browser received. */
export function actionErrorKind(error: unknown): ActionErrorKind | null {
  const digest = (error as { digest?: unknown } | null)?.digest;
  return typeof digest === "string" && digest.startsWith(PREFIX)
    ? (digest.slice(PREFIX.length) as ActionErrorKind)
    : null;
}
