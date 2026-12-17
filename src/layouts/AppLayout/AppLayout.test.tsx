import {act, fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {getListTasksQueryKey, useListTasks} from '@/api/generated/tasks/tasks';
import {AuthLayout} from '@/layouts/AuthLayout/AuthLayout';
import LoginPage from '@/pages/LoginPage/LoginPage';
import {routes, taskDetailPath} from '@/routes';
import {mockApi, problem, wasSent} from '@/test/api';
import {alice, lunch, unauthenticated} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes} from '@/test/render';
import {AppLayout} from './AppLayout';

const notLoggedIn = {status: 401, body: problem(unauthenticated.status, unauthenticated.code)};

/** A page of the app that loads the tasks, so there is user data in the cache. */
const TaskTitles = () => {
  const tasks = useListTasks();
  return (
    <ul>
      {tasks.data?.map((task) => (
        <li key={task.key}>{task.title}</li>
      ))}
    </ul>
  );
};

const mockBackend = (loggedIn: boolean) => {
  const session = {active: loggedIn};
  const whenLoggedIn = (reply: {status: number; body?: unknown}) => () =>
    session.active ? reply : notLoggedIn;
  const fetchMock = mockApi({
    'GET /api/me': whenLoggedIn({status: 200, body: alice}),
    'GET /api/tasks': whenLoggedIn({status: 200, body: [lunch]}),
    'POST /api/login': () => {
      session.active = true;
      return {status: 200, body: alice};
    },
    'POST /api/logout': () => {
      session.active = false;
      return {status: 204};
    },
  });
  return {session, fetchMock};
};

const renderApp = (initialPath: string = routes.home) =>
  renderRoutes(
    <>
      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<LoginPage />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route index element={<TaskTitles />} />
        <Route path={routes.taskDetail} element={<TaskTitles />} />
      </Route>
    </>,
    initialPath
  );

const logIn = () => {
  fireEvent.change(screen.getByLabelText(tPart('auth.username')), {
    target: {value: alice.username},
  });
  fireEvent.change(screen.getByLabelText(tPart('auth.password')), {
    target: {value: 'password123'},
  });
  fireEvent.click(screen.getByRole('button', {name: tPart('auth.login.submit')}));
};

afterEach(() => jest.restoreAllMocks());

test('shows the page and the user menu to a logged-in user', async () => {
  mockBackend(true);

  renderApp();

  expect(await screen.findByText(lunch.title)).toBeInTheDocument();
  expect(screen.getByRole('button', {name: new RegExp(alice.username)})).toBeInTheDocument();
  expect(currentPath()).toBe(routes.home);
});

test('sends a visitor to the login page and back to the page they wanted after login', async () => {
  mockBackend(false);
  const wanted = taskDetailPath(lunch.key);

  renderApp(wanted);

  await waitFor(() => expect(currentPath()).toBe(routes.login));
  logIn();
  await waitFor(() => expect(currentPath()).toBe(wanted));
  expect(await screen.findByText(lunch.title)).toBeInTheDocument();
});

test('logout ends the session, forgets the data of the user and goes to the login page', async () => {
  const {fetchMock} = mockBackend(true);
  const queryClient = renderApp();
  await screen.findByText(lunch.title);

  fireEvent.keyDown(screen.getByRole('button', {name: new RegExp(alice.username)}), {
    key: 'Enter',
  });
  fireEvent.click(screen.getByRole('menuitem', {name: t('auth.logout')}));

  await waitFor(() => expect(currentPath()).toBe(routes.login));
  expect(wasSent(fetchMock, 'POST /api/logout')).toBe(true);
  expect(queryClient.getQueryData(getListTasksQueryKey())).toBeUndefined();
});

test('a failed check of the session offers a retry instead of a login redirect', async () => {
  let meReply: {status: number; body?: unknown} = {
    status: 500,
    body: problem(500, 'INTERNAL_ERROR'),
  };
  mockApi({
    'GET /api/me': () => meReply,
    'GET /api/tasks': {status: 200, body: [lunch]},
  });

  renderApp();

  expect(await screen.findByRole('alert')).toHaveTextContent(t('error.load'));
  expect(currentPath()).toBe(routes.home);

  meReply = {status: 200, body: alice};
  fireEvent.click(screen.getByRole('button', {name: t('common.retry')}));

  expect(await screen.findByText(lunch.title)).toBeInTheDocument();
});

test('an expired session leads to the login page once and drops the data of the user', async () => {
  const {session} = mockBackend(true);
  const queryClient = renderApp();
  await screen.findByText(lunch.title);

  // The next request finds the session gone, e.g. reloading the tasks.
  session.active = false;
  await act(() => queryClient.invalidateQueries({queryKey: getListTasksQueryKey()}));

  // The cached user must not send the login page back to the app (a redirect loop).
  await waitFor(() => expect(currentPath()).toBe(routes.login));
  expect(queryClient.getQueryData(getListTasksQueryKey())).toBeUndefined();
});
