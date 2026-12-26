import { unstable_cache as cache } from "next/cache";
import {
  cacheExchange,
  createClient,
  fetchExchange,
  stringifyDocument,
} from "@urql/core";
import type { AnyVariables, DocumentInput, OperationResult } from "@urql/core";
import { registerUrql } from "@urql/next/rsc";
import { env } from "@/env";
import previewSession from "@/services/sessions/preview";

interface QueryProps<T, P> {
  query: DocumentInput<T, P>;
  variables: P;
  previewToken?: string;
  fetchOptions?: RequestInit;
}

type APIClient = <Query, Variables extends AnyVariables = AnyVariables>(
  props: QueryProps<Query, Variables>
) => Promise<Pick<OperationResult<Query, Variables>, "data">>;

const queryAPI: APIClient = async ({
  query,
  variables,
  fetchOptions,
  previewToken,
}) => {
  const token = previewToken || (await previewSession().token());
  const params = new URLSearchParams({});

  if (token) {
    params.set("token", token);
  }

  const { href: url } = new URL(
    `?${params.toString()}`,
    env.NEXT_PUBLIC_API_URL
  );

  const makeClient = () => {
    return createClient({
      url,
      exchanges: [cacheExchange, fetchExchange],
      fetchOptions: { cache: "no-store" },
    });
  };

  const { getClient } = registerUrql(makeClient);

  // Throws, so that a failed answer fails the page. Taken for missing content,
  // it would make an empty page or a 404, which Next then keeps.
  const request = async () => {
    const { data, error } = await getClient()
      .query(query, variables)
      .toPromise();

    if (error) {
      throw error;
    }

    return { data };
  };

  if (token || fetchOptions?.cache === "no-store") {
    return request();
  }

  // fetch's own cache would also keep GraphQL errors, as they come with a 200.
  // This one keeps what `request` returns, until /api/revalidate expires it.
  return cache(
    request,
    [url, stringifyDocument(query), JSON.stringify(variables)],
    fetchOptions?.next
  )();
};

export default queryAPI;
