import {fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {AuthLayout} from '@/layouts/AuthLayout/AuthLayout';
import {routes} from '@/routes';
import {mockApi, problem, sentBody} from '@/test/api';
import {alice, unauthenticated} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes} from '@/test/render';
import RegisterPage from './RegisterPage';

const credentials = {username: alice.username, password: 'Correct-horse-1'};

const register = (reply: {status: number; body?: unknown}) => {
  const fetchMock = mockApi({
    'GET /api/me': {status: 401, body: problem(unauthenticated.status, unauthenticated.code)},
    'POST /api/register': reply,
  });
  renderRoutes(
    <>
      <Route element={<AuthLayout />}>
        <Route path={routes.register} element={<RegisterPage />} />
      </Route>
      <Route path="*" element={null} />
    </>,
    routes.register
  );
  fireEvent.change(screen.getByLabelText(tPart('auth.username')), {
    target: {value: credentials.username},
  });
  fireEvent.change(screen.getByLabelText(tPart('auth.password')), {
    target: {value: credentials.password},
  });
  fireEvent.click(screen.getByRole('button', {name: tPart('auth.register.submit')}));
  return fetchMock;
};

test('creates the account and logs the user in', async () => {
  const fetchMock = register({status: 201, body: alice});

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
  expect(sentBody(fetchMock, 'POST /api/register')).toEqual(credentials);
});

test('shows a taken username on the field, without a toast', async () => {
  const taken = {field: 'username', code: 'USERNAME_TAKEN', message: 'Taken.'};
  register({status: 409, body: problem(409, 'USERNAME_TAKEN', [taken])});

  const username = screen.getByLabelText(tPart('auth.username'));
  await waitFor(() =>
    expect(username).toHaveAccessibleDescription(t('error.field.USERNAME_TAKEN'))
  );
  expect(username).toHaveAttribute('aria-invalid', 'true');
  // Only the message under the field: no toast repeats it.
  expect(screen.getAllByText(t('error.field.USERNAME_TAKEN'))).toHaveLength(1);
  expect(currentPath()).toBe(routes.register);
});

test('shows a general error as a toast', async () => {
  register({status: 500, body: problem(500, 'INTERNAL_ERROR')});

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
  expect(screen.getByLabelText(tPart('auth.username'))).toHaveAttribute('aria-invalid', 'false');
  expect(currentPath()).toBe(routes.register);
});
