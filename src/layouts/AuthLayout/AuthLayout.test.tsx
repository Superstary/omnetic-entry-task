import {screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import type {ReturnToState} from '@/lib/returnTo';
import {editTaskPath, routes} from '@/routes';
import {mockApi, problem} from '@/test/api';
import {alice, lunch, unauthenticated} from '@/test/fixtures';
import {currentPath, renderRoutes} from '@/test/render';
import {AuthLayout} from './AuthLayout';

const AUTH_PAGE = 'Auth page content';

const renderAuth = (state?: ReturnToState) =>
  renderRoutes(
    <>
      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<p>{AUTH_PAGE}</p>} />
      </Route>
      <Route path="*" element={null} />
    </>,
    {pathname: routes.login, state}
  );

test('shows the login page to a visitor', async () => {
  mockApi({
    'GET /api/me': {status: 401, body: problem(unauthenticated.status, unauthenticated.code)},
  });

  renderAuth();

  expect(await screen.findByText(AUTH_PAGE)).toBeInTheDocument();
  expect(currentPath()).toBe(routes.login);
});

test('sends a logged-in user to the tasks', async () => {
  mockApi({'GET /api/me': {status: 200, body: alice}});

  renderAuth();

  await waitFor(() => expect(currentPath()).toBe(routes.home));
});

test('sends a logged-in user back to the page they came from', async () => {
  mockApi({'GET /api/me': {status: 200, body: alice}});
  const from = editTaskPath(lunch.key);

  renderAuth({from});

  await waitFor(() => expect(currentPath()).toBe(from));
});
