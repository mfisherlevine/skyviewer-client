import type { Redirect } from "next/dist/lib/load-custom-routes";
import { env } from "../env";
import { languages } from "../lib/i18n/settings";

const query = `{
  toursEntries {
    ... on tour_Entry {
      slug
      tourCategory
    }
  }
}`;

/** Tours were at `/tours/<tour>` until their category joined the path */
const redirects = async (): Promise<Array<Redirect>> => {
  const response = await fetch(env.NEXT_PUBLIC_API_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const { data, errors } = await response.json();

  if (!data?.toursEntries) {
    throw new Error(`The CMS sent no tours: ${JSON.stringify(errors)}`);
  }

  const locales = languages.join("|");

  return data.toursEntries.map(({ slug, tourCategory }) => {
    return {
      source: `/:locale(${locales})?/tours/${slug}/:page(intro|tour|summary)?`,
      // `*` is how a destination leaves out a missing parameter
      destination: `/:locale*/tours/${tourCategory}/${slug}/:page*`,
      permanent: false,
    };
  });
};

export default redirects;
