import {QueryClientProvider, type QueryClient} from '@tanstack/react-query';
import {render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {MemoryRouter, Routes, useLocation, type InitialEntry} from 'react-router';
import '@/i18n/i18n';
import type {Task} from '@/api/generated/model';
import {getListTasksQueryOptions} from '@/api/generated/tasks/tasks';
import {createQueryClient} from '@/api/queryClient';
import {Toaster} from '@/components/ui/Sonner';

// Hidden and without a role, so it does not get in the way of queries by role.
const CurrentPath = () => (
  <div data-testid="current-path" hidden>
    {useLocation().pathname}
  </div>
);

/**
 * Renders `<Route>`s the way the app does: the app's query client, a router and the toaster.
 * Failed loads are not retried, so an error state shows right away. `seed` fills the cache before
 * the first render, as an earlier page would have.
 */
export const renderRoutes = (
  routes: ReactNode,
  initialEntry: InitialEntry = '/',
  seed?: (queryClient: QueryClient) => void
) => {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: {...queryClient.getDefaultOptions().queries, retry: false},
  });
  seed?.(queryClient);
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>{routes}</Routes>
        <CurrentPath />
      </MemoryRouter>
      <Toaster />
    </QueryClientProvider>
  );
  return queryClient;
};

export const currentPath = () => screen.getByTestId('current-path').textContent;

/**
 * Caches the task list as the tasks page leaves it: with its query function, so pages that reload
 * the list after a change can refetch it.
 */
export const seedTaskList = (queryClient: QueryClient, tasks: Task[]): void => {
  const {queryKey, queryFn} = getListTasksQueryOptions();
  queryClient.getQueryCache().build(queryClient, {queryKey, queryFn});
  queryClient.setQueryData(queryKey, tasks);
};
