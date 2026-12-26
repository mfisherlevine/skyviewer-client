import { FunctionComponent } from "react";
import { setRequestLocale } from "next-intl/server";
import TourSummary from "@/components/pages/TourSummary";

const SummaryPage: FunctionComponent<WithSearchParams<TourProps>> = async ({
  params,
}) => {
  const { tour, locale } = await params;

  setRequestLocale(locale);
  return <TourSummary {...{ tour }} />;
};

export default SummaryPage;
