import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk session plumbing only. Auth gates live on the resources
 * (see `requireBeheerAccess` / `requireAdminAuth` and `src/app/beheer/layout.tsx`).
 */
export default clerkMiddleware({
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api)(.*)",
  ],
};
