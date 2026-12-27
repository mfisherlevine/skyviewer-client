"use client";
import { FC } from "react";
import { useLocale } from "next-intl";
import { env } from "@/env";
import { getPathname, usePathname } from "@/lib/i18n/navigation";

/**
 * Metadata can't do this: it resolves `alternates.canonical` against the route's
 * own path, `/en/explorer`, which only redirects to `/explorer`. React moves the
 * link into the head.
 */
const CanonicalLink: FC = () => {
  const path = getPathname({ href: usePathname(), locale: useLocale() });

  return (
    <link
      rel="canonical"
      href={new URL(path, env.NEXT_PUBLIC_BASE_URL).toString()}
    />
  );
};

CanonicalLink.displayName = "Atomic.CanonicalLink";

export default CanonicalLink;
