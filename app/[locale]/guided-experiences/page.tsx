import { FC } from "react";
import { setRequestLocale } from "next-intl/server";
import { getGuidedExperiences } from "@/services/api/guidedExperiences";
import GuidedExperiencesPage from "@/components/pages/GuidedExperiences";

const GuidedExperiences: FC<RootProps> = async ({ params }) => {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getGuidedExperiences();

  if (!data) {
    throw new Error("The CMS has no guided experiences page");
  }

  return <GuidedExperiencesPage {...data} />;
};

export default GuidedExperiences;
