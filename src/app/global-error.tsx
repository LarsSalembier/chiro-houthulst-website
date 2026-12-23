"use client";

import { useEffect } from "react";

/**
 * Last resort when even the root layout fails: no fonts, no components, just
 * enough to explain and reload. Uses inline styles on purpose.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="nl-BE">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          padding: "1.25rem",
          fontFamily: "system-ui, sans-serif",
          background: "oklch(0.995 0.002 265)",
          color: "oklch(0.235 0.014 265)",
        }}
      >
        <main style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontSize: "2.5rem", lineHeight: 1.1, margin: 0 }}>
            Hier liep iets mis.
          </h1>
          <p
            style={{
              fontSize: "1.125rem",
              lineHeight: 1.6,
              color: "oklch(0.47 0.022 265)",
            }}
          >
            De website van Chiro Houthulst kon niet laden. Probeer het opnieuw,
            of kom straks terug.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: "3rem",
              padding: "0 1.5rem",
              border: 0,
              borderRadius: "999px",
              background: "oklch(0.394 0.127 7)",
              color: "#fff",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Opnieuw proberen
          </button>
        </main>
      </body>
    </html>
  );
}
