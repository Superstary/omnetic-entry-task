import {fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {AuthLayout} from '@/layouts/AuthLayout/AuthLayout';
import {routes} from '@/routes';
import {mockApi, problem, sentBody} from '@/test/api';
import {alice, unauthenticated} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes} from '@/test/render';
import LoginPage from './LoginPage';

const credentials = {username: alice.username, password: 'password123'};

/** GET /api/me answers "not logged in"; POST /api/login answers with the given reply. */
const mockLogin = (reply: {status: number; body?: unknown}) =>
  mockApi({
    'GET /api/me': {status: 401, body: problem(unauthenticated.status, unauthenticated.code)},
    'POST /api/login': reply,
  });

const renderLogin = () => {
  renderRoutes(
    <>
      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<LoginPage />} />
      </Route>
      <Route path="*" element={null} />
    </>,
    {pathname: routes.login}
  );
  fireEvent.change(screen.getByLabelText(tPart('auth.username')), {
    target: {value: credentials.username},
  });
  fireEvent.change(screen.getByLabelText(tPart('auth.password')), {
    target: {value: credentials.password},
  });
  fireEvent.click(screen.getByRole('button', {name: tPart('auth.login.submit')}));
};

test('posts the credentials and opens the tasks on success', async () => {
  const fetchMock = mockLogin({status: 200, body: alice});

  renderLogin();

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
  expect(sentBody(fetchMock, 'POST /api/login')).toEqual(credentials);
});

test('shows wrong credentials as a toast and stays on the login page', async () => {
  mockLogin({status: 401, body: problem(401, 'INVALID_CREDENTIALS')});

  renderLogin();

  expect(await screen.findByText(t('error.code.INVALID_CREDENTIALS'))).toBeInTheDocument();
  expect(currentPath()).toBe(routes.login);
});
