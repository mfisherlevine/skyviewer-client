import { FunctionComponent } from "react";
import { setRequestLocale } from "next-intl/server";
import AladinTemplate from "@/components/templates/Aladin";
import EmbeddedExplorer from "@/components/organisms/Embedded";
import CurrentPositionPopover from "@/components/organisms/CurrentPositionPopover";
import { getEmbedPage } from "@/services/api/embed";

const EmbeddedPage: FunctionComponent<RootProps> = async ({ params }) => {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getEmbedPage(locale);

  if (!data) {
    throw new Error("The CMS has no embed page");
  }

  const { surveys, fovRange, ...configuredOptions } = data;

  return (
    <AladinTemplate
      fovRange={fovRange}
      layers={surveys}
      options={configuredOptions}
      embedded
      initializeWithParams
    >
      <EmbeddedExplorer />
      <CurrentPositionPopover />
    </AladinTemplate>
  );
};

export default EmbeddedPage;
