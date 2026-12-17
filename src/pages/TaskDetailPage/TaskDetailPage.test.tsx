import {fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {getListTasksQueryKey} from '@/api/generated/tasks/tasks';
import {editTaskPath, routes, taskDetailPath} from '@/routes';
import {mockApi, mockPendingFetch, problem, sentBody, wasSent} from '@/test/api';
import {lunch, meeting} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes, seedTaskList} from '@/test/render';
import TaskDetailPage from './TaskDetailPage';

const taskUrl = `/api/tasks/${lunch.key}`;
const listKey = getListTasksQueryKey();
const serverError = {status: 500, body: problem(500, 'INTERNAL_ERROR')};

/** Opens the detail of `lunch`, coming from the list (`[lunch, meeting]` cached) or by its URL. */
const renderDetailPage = ({fromList}: {fromList: boolean}) =>
  renderRoutes(
    <>
      <Route path={routes.taskDetail} element={<TaskDetailPage />} />
      <Route path="*" element={null} />
    </>,
    taskDetailPath(lunch.key),
    (queryClient) => fromList && seedTaskList(queryClient, [lunch, meeting])
  );

const renderDetail = (replies: Parameters<typeof mockApi>[0], fromList = false) => {
  const fetchMock = mockApi({[`GET ${taskUrl}`]: {status: 200, body: lunch}, ...replies});
  const queryClient = renderDetailPage({fromList});
  return {fetchMock, queryClient};
};

test('shows the loaded task', async () => {
  renderDetail({});

  expect(await screen.findByRole('heading', {name: lunch.title})).toBeInTheDocument();
  expect(screen.getByText(lunch.key)).toBeInTheDocument();
});

test('coming from the list, shows the task at once, without waiting for its request', () => {
  mockPendingFetch();

  renderDetailPage({fromList: true});

  expect(screen.getByRole('heading', {name: lunch.title})).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('Edit opens the task form', async () => {
  renderDetail({});

  fireEvent.click(await screen.findByRole('button', {name: tPart('taskDetail.edit')}));

  await waitFor(() => expect(currentPath()).toBe(editTaskPath(lunch.key)));
});

test('the checkbox marks the task as completed, in the list too', async () => {
  const completed = {...lunch, completed: true};
  let saved = lunch;
  const {fetchMock, queryClient} = renderDetail(
    {
      [`GET ${taskUrl}`]: () => ({status: 200, body: saved}),
      [`PATCH ${taskUrl}`]: () => {
        saved = completed;
        return {status: 200, body: completed};
      },
      'GET /api/tasks': () => ({status: 200, body: [saved, meeting]}),
    },
    true
  );

  fireEvent.click(await screen.findByRole('checkbox', {name: t('taskDetail.markCompleted')}));

  expect(await screen.findByRole('checkbox', {name: t('task.markIncomplete')})).toBeChecked();
  await waitFor(() => expect(queryClient.getQueryData(listKey)).toEqual([completed, meeting]));
  expect(sentBody(fetchMock, `PATCH ${taskUrl}`)).toEqual({completed: true});
  expect(await screen.findByText(t('task.markedCompleted', {key: lunch.key}))).toBeInTheDocument();
});

test('a failed toggle keeps the task and shows an error toast', async () => {
  renderDetail({[`PATCH ${taskUrl}`]: serverError});

  fireEvent.click(await screen.findByRole('checkbox', {name: t('taskDetail.markCompleted')}));

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
  expect(screen.getByRole('checkbox', {name: t('taskDetail.markCompleted')})).not.toBeChecked();
});

test('Delete removes the task, from the list too, and goes back to the list', async () => {
  const {fetchMock, queryClient} = renderDetail(
    {[`DELETE ${taskUrl}`]: {status: 204}, 'GET /api/tasks': {status: 200, body: [meeting]}},
    true
  );

  fireEvent.click(await screen.findByRole('button', {name: t('task.delete')}));

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
  expect(wasSent(fetchMock, `DELETE ${taskUrl}`)).toBe(true);
  expect(queryClient.getQueryData(listKey)).toEqual([meeting]);
  expect(await screen.findByText(t('task.deleted', {key: lunch.key}))).toBeInTheDocument();
});

test('a failed delete stays on the task and shows an error toast', async () => {
  renderDetail({[`DELETE ${taskUrl}`]: serverError});

  fireEvent.click(await screen.findByRole('button', {name: t('task.delete')}));

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
  expect(currentPath()).toBe(taskDetailPath(lunch.key));
  expect(screen.getByRole('button', {name: t('task.delete')})).toBeEnabled();
});

test('a task that does not exist shows "not found" with a way back', async () => {
  renderDetail({[`GET ${taskUrl}`]: {status: 404, body: problem(404, 'TASK_NOT_FOUND')}});

  fireEvent.click(await screen.findByRole('button', {name: t('notFound.backToTasks')}));

  expect(currentPath()).toBe(routes.tasks);
});

test('a slash in the key stays in the path of the task, it never reaches another endpoint', async () => {
  // React Router decodes %2F: without encoding, the app would fetch /api/tasks/../me = /api/me.
  const fetchMock = mockApi({
    'GET /api/tasks/..%2Fme': {status: 404, body: problem(404, 'NOT_FOUND')},
  });

  renderRoutes(
    <>
      <Route path={routes.taskDetail} element={<TaskDetailPage />} />
      <Route path="*" element={null} />
    </>,
    '/tasks/..%2Fme'
  );

  expect(await screen.findByRole('heading', {name: t('notFound.task.title')})).toBeInTheDocument();
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/tasks/..%2Fme']);
});
