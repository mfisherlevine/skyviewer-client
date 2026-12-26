import { FunctionComponent } from "react";
import { setRequestLocale } from "next-intl/server";
import Home from "@/components/pages/Home";

// the proxy leaves paths with a dot alone, so /robots.txt comes here as a locale
export const dynamicParams = false;

const RootPage: FunctionComponent<RootProps> = async ({ params }) => {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Home {...{ locale }} />;
};

export default RootPage;
