import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk session plumbing only. Auth gates live on the resources
 * (see `requireBeheerAccess` / `requireAdminAuth` and the admin layout).
 *
 * Runs only on admin, sign-in and API routes: public pages never touch
 * Clerk, so visitors get no cookies (see the cookie policy). Server actions
 * post to the page they are called from, so admin actions stay covered.
 */
export default clerkMiddleware({
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
});

export const config = {
  matcher: [
    "/beheer/:path*",
    "/sign-in/:path*",
    "/sign-up/:path*",
    "/unauthorized",
    "/(api)(.*)",
  ],
};
