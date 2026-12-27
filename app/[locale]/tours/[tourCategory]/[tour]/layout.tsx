import { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { FC, PropsWithChildren } from "react";
import { assetAlt } from "@/lib/canto/metadata";
import { getTourMetadata } from "@/services/api/tours";
import { getToursPaths, isTourPath } from "@/services/api/tours/paths";

export const generateStaticParams = async ({
  params: { locale },
}: {
  params: RootParams;
}) => {
  const tours = await getToursPaths({ locale });

  return tours.map(({ slug, tourCategory }) => {
    return { tourCategory, tour: slug };
  });
};

export async function generateMetadata({
  params,
}: TourProps): Promise<Metadata> {
  const { locale, tourCategory, tour } = await params;
  setRequestLocale(locale);

  if (!(await isTourPath({ locale, tourCategory, tour }))) {
    notFound();
  }

  const data = await getTourMetadata({ slug: tour });

  if (!data) {
    throw new Error(`The CMS has no metadata for the tour ${tour}`);
  }

  const { title, thumbnail } = data;

  return {
    title,
    openGraph: {
      images: {
        url: thumbnail.url.directUrlPreview,
        width: thumbnail.width,
        height: thumbnail.height,
        alt: assetAlt(thumbnail.additional),
      },
    },
  };
}

const TourLayout: FC<PropsWithChildren> = ({ children }) => {
  return <>{children}</>;
};

export default TourLayout;
