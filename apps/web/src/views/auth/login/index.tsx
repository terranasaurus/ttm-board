import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { useState } from "react";

import { authClient } from "@kan/auth/client";
import { env } from "@kan/shared/env";

import type { SocialProvidersProps } from "~/utils/social-providers";
import { Auth } from "~/components/AuthForm";
import { PageHead } from "~/components/PageHead";
<<<<<<< HEAD
import PatternedBackground from "~/components/PatternedBackground";
import BrandMark from "~/components/BrandMark";
=======
import { AuthLayout } from "../components/AuthLayout";
>>>>>>> upstream/main

export default function LoginPage({ socialProviders }: SocialProvidersProps) {
  const router = useRouter();
  const isSignUpDisabled = env("NEXT_PUBLIC_DISABLE_SIGN_UP") === "true";
  const [isMagicLinkSent, setIsMagicLinkSent] = useState<boolean>(false);
  const [magicLinkRecipient, setMagicLinkRecipient] = useState<string>("");

  const redirect = useSearchParams().get("next");

  const handleMagicLinkSent = (value: boolean, recipient: string) => {
    setIsMagicLinkSent(value);
    setMagicLinkRecipient(recipient);
  };

  const { data } = authClient.useSession();

  if (data?.user.id) router.push(redirect ?? "/boards");

  return (
    <>
<<<<<<< HEAD
      <PageHead title={t`Login | TTM Portal`} />
      <main className="h-screen bg-light-100 pt-20 dark:bg-dark-50 sm:pt-0">
        <div className="justify-top flex h-full flex-col items-center px-4 sm:justify-center">
          <div className="z-10 flex w-full flex-col items-center">
            <Link href="/">
              <BrandMark size="lg" className="mb-6" />
            </Link>
            <p className="mb-10 text-3xl font-bold tracking-tight text-light-1000 dark:text-dark-1000">
              {isMagicLinkSent ? t`Check your inbox` : t`Welcome back`}
            </p>
            {isMagicLinkSent ? (
              <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <p className="text-md mt-2 text-center text-light-1000 dark:text-dark-1000">
                  <Trans>
                    Click on the link we've sent to {magicLinkRecipient} to sign
                    in.
                  </Trans>
                </p>
              </div>
            ) : (
              <div className="w-full rounded-lg border border-light-500 bg-light-300 px-4 py-10 dark:border-dark-400 dark:bg-dark-200 sm:max-w-md lg:px-10">
                <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                  <Auth setIsMagicLinkSent={handleMagicLinkSent} />
                </div>
              </div>
            )}
            {/* TTM: always shown. Sign-up is invite-only, but people added
                under Members still need to reach the form to create their account. */}
            {!isMagicLinkSent && (
              <div className="mt-4 space-y-1 text-center text-sm text-light-1000 dark:text-dark-1000">
                <p>
                  {isSignUpDisabled ? "First time here? " : "Don't have an account? "}
                  <span className="underline">
                    <Link href={redirect ? `/signup?next=${redirect}` : "/signup"}>
                      Create your account
                    </Link>
                  </span>
                </p>
                <p className="text-xs text-light-900 dark:text-dark-900">
                  Forgot your password? Ask Terran for a reset link.
                </p>
              </div>
            )}
          </div>
          <PatternedBackground />
        </div>
      </main>
=======
      <PageHead title={t`Login | kan.bn`} />
      <AuthLayout
        title={isMagicLinkSent ? t`Check your inbox` : t`Welcome back`}
        footer={
          !isSignUpDisabled || redirect?.startsWith("/invite/") ? (
            <Trans>
              Don't have an account?{" "}
              <span className="font-medium text-light-1000 hover:underline dark:text-dark-1000">
                <Link href={redirect ? `/signup?next=${redirect}` : "/signup"}>
                  Sign up
                </Link>
              </span>
            </Trans>
          ) : undefined
        }
      >
        {isMagicLinkSent ? (
          <p className="text-center text-sm text-light-900 dark:text-dark-900">
            <Trans>
              Click on the link we've sent to {magicLinkRecipient} to sign in.
            </Trans>
          </p>
        ) : (
          <Auth
            setIsMagicLinkSent={handleMagicLinkSent}
            socialProviders={socialProviders}
          />
        )}
      </AuthLayout>
>>>>>>> upstream/main
    </>
  );
}
