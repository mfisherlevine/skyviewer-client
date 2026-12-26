import { FunctionComponent, Suspense } from "react";

import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getTour } from "@/services/api/tours";
import { isTourPath } from "@/services/api/tours/paths";
import TourIntro from "@/components/pages/TourIntro";

const TourIntroPage: FunctionComponent<WithSearchParams<TourProps>> = async ({
  params,
}) => {
  const { tour, tourCategory, locale } = await params;

  setRequestLocale(locale);

  if (!(await isTourPath({ locale, tourCategory, tour }))) {
    notFound();
  }

  const data = await getTour({ slug: tour });

  if (!data) {
    throw new Error(`The CMS has no introduction for the tour ${tour}`);
  }

  return (
    <Suspense>
      <TourIntro {...data} />
    </Suspense>
  );
};

export default TourIntroPage;
