import "@/styles/styles.scss";
import clsx from "clsx/lite";
import { FunctionComponent, PropsWithChildren } from "react";
import { hasLocale } from "next-intl";
import { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { ViewTransitions } from "next-view-transitions";
import StyledComponentsRegistry from "@rubin-epo/epo-react-lib/StyledComponentsRegistry";
import Script from "next/script";
import { SourceSansPro, NotoSansJapanese } from "@/lib/fonts";
import { fallbackLng, languages } from "@/lib/i18n/settings";
import { routing } from "@/lib/i18n/routing";
import { serverTranslation } from "@/lib/i18n/server";
import I18NextClientProvider from "@/contexts/i18next";
import CanonicalLink from "@/components/atomic/CanonicalLink";
import SkeletonGlobal from "@/components/organisms/SkeletonGlobal";
import { env } from "@/env";
import { getGlobalData } from "@/services/api/global";
import PreviewMode from "@/components/organisms/PreviewMode";
import { GlobalDataProvider } from "@/contexts/GlobalData";

// Refuse unknown paths instead of rendering each one and keeping the result.
// Unknown tours and categories come here, and so does /robots.txt, as a locale:
// the proxy leaves paths with a dot alone.
export const dynamicParams = false;

export const generateStaticParams = () => {
  return languages.map((locale) => {
    return { locale };
  });
};

export async function generateMetadata({
  params,
}: RootProps): Promise<Metadata> {
  const { locale = fallbackLng } = await params;
  const globals = await getGlobalData({ locale });
  const { t } = await serverTranslation(locale, "translation");
  const title = globals?.siteTitle || t("title");

  return {
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    metadataBase: new URL(env.NEXT_PUBLIC_BASE_URL),
    openGraph: {
      description: globals?.siteDescription ?? undefined,
      locale,
    },
    icons: {
      icon: [
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
  };
}

export const generateViewport = (): Viewport => {
  return { themeColor: "#000000" };
};

const RootLayout: FunctionComponent<PropsWithChildren<RootProps>> = async ({
  children,
  params,
}) => {
  const { locale = fallbackLng } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <ViewTransitions>
      <html lang={locale}>
        <head>
          <link rel="shortcut icon" href="/favicon.ico" />
        </head>
        <body
          className={clsx(SourceSansPro.variable, NotoSansJapanese.variable)}
        >
          <I18NextClientProvider locale={locale}>
            <CanonicalLink />
            <GlobalDataProvider>
              <StyledComponentsRegistry>
                <SkeletonGlobal>
                  <PreviewMode />
                  {children}
                </SkeletonGlobal>
              </StyledComponentsRegistry>
            </GlobalDataProvider>
          </I18NextClientProvider>
          {env.PLAUSIBLE_DOMAIN && (
            <Script
              defer
              data-domain={env.PLAUSIBLE_DOMAIN}
              src="https://plausible.io/js/script.pageview-props.tagged-events.js"
            />
          )}
        </body>
      </html>
    </ViewTransitions>
  );
};

export default RootLayout;
