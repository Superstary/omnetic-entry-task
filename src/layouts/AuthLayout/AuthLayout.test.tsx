import {screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {routes} from '@/routes';
import {mockApi, problem} from '@/test/api';
import {alice, unauthenticated} from '@/test/fixtures';
import {currentPath, renderRoutes} from '@/test/render';
import {AuthLayout} from './AuthLayout';

const AUTH_PAGE = 'Auth page content';

const renderAuth = () =>
  renderRoutes(
    <>
      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<p>{AUTH_PAGE}</p>} />
      </Route>
      <Route path="*" element={null} />
    </>,
    {pathname: routes.login}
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

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
});
