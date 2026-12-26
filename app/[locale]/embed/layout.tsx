import { Metadata } from "next";
import { FC, PropsWithChildren } from "react";
import { fallbackLng } from "@/lib/i18n/settings";
import { getEmbedPage } from "@/services/api/embed";

export const generateMetadata = async ({
  params,
}: RootProps): Promise<Metadata> => {
  const { locale = fallbackLng } = await params;
  const data = await getEmbedPage(locale);

  return {
    title: data?.title,
  };
};

const EmbedLayout: FC<PropsWithChildren> = ({ children }) => {
  return <>{children}</>;
};

export default EmbedLayout;
