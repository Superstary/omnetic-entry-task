import {MutationCache, QueryCache, QueryClient, type QueryKey} from '@tanstack/react-query';
import {errorStatus, getProblem} from '@/api/errors';
import {getMeQueryKey} from '@/api/generated/auth/auth';

// Client errors (401, 404, 422…) will not succeed on a second try, so only other failures are retried.
const shouldRetry = (failureCount: number, error: unknown) => {
  const status = errorStatus(error);
  return !(status !== undefined && status < 500) && failureCount < 2;
};

const meQueryKey = getMeQueryKey();
const isMeQuery = (query: {queryKey: QueryKey}) => query.queryKey[0] === meQueryKey[0];

/**
 * Showing errors is up to the components (a form shows field errors on its fields, other actions
 * call showErrorToast, failed loads show an ErrorState). Only an expired session is handled here,
 * because it is application state, not a message.
 */
export function createQueryClient(): QueryClient {
  // A 401 UNAUTHENTICATED means the session expired. Refetching `me` then fails with 401 too, and
  // AppLayout redirects to the login page. A failed login is 401 INVALID_CREDENTIALS instead.
  const onSessionExpired = (error: unknown) => {
    if (errorStatus(error) === 401 && getProblem(error)?.code !== 'INVALID_CREDENTIALS') {
      void queryClient.invalidateQueries({queryKey: meQueryKey});
    }
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (!isMeQuery(query)) {
          onSessionExpired(error);
          return;
        }
        // `me` failing with 401 is the "not logged in" answer. Drop the data of the previous
        // user (their tasks), so whoever logs in next does not see it.
        if (errorStatus(error) === 401) {
          queryClient.removeQueries({predicate: (cached) => !isMeQuery(cached)});
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: onSessionExpired,
    }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
      },
    },
  });

  return queryClient;
}

export const queryClient = createQueryClient();
