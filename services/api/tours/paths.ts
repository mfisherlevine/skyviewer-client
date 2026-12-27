"server-only";
import { z } from "zod/v4";
import tagStore from "../tags";
import { graphql } from "@/gql";
import queryAPI from "@/services/api/client";
import { siteFromLocale } from "@/lib/i18n/site";

// throws on an empty list, or the build would pass without any tour
const Tours = z
  .array(
    z.object({
      slug: z.string(),
      tourCategory: z.string(),
    })
  )
  .min(1);

export async function getToursPaths({ locale }: { locale: string }) {
  const site = siteFromLocale(locale);

  const query = graphql(`
    query ToursPaths($site: [String]) {
      toursEntries(site: $site) {
        ... on tour_Entry {
          slug
          tourCategory
        }
      }
    }
  `);

  const { data } = await queryAPI({
    query,
    variables: { site: [site] },
    fetchOptions: {
      next: { tags: [tagStore.tours] },
    },
  });

  return Tours.parse(data?.toursEntries);
}

/**
 * Whether the CMS lists this tour. `dynamicParams = false` doesn't refuse
 * unknown ones at `.../tour`, which is rendered on every view, and each would
 * leave the CMS's answers about it on disk. Nor does it know of tours that were
 * deleted since the build.
 */
export async function isTourPath({
  locale,
  tourCategory,
  tour,
}: RootParams & TourCategoryParams & TourParams) {
  const tours = await getToursPaths({ locale });

  return tours.some((listed) => {
    return listed.slug === tour && listed.tourCategory === tourCategory;
  });
}
