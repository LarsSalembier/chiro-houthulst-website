import { SignIn } from "@clerk/nextjs";
import { LoginStatus } from "~/components/admin/login-status";

export default function SignInPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
      <LoginStatus>
        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/beheer"
          appearance={{
            elements: {
              rootBox: "mx-auto w-full max-w-md",
              card: "shadow-none",
            },
          }}
        />
      </LoginStatus>
    </div>
  );
}
