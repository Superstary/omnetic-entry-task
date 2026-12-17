import {fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {getListTasksQueryKey} from '@/api/generated/tasks/tasks';
import {editTaskPath, routes} from '@/routes';
import {mockApi, problem, sentBody} from '@/test/api';
import {lunch, meeting} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes, seedTaskList} from '@/test/render';
import EditTaskPage from './EditTaskPage';

const taskUrl = `/api/tasks/${lunch.key}`;
const changed = {title: 'Dinner with Eddie', description: lunch.description};

const renderEdit = (replies: Parameters<typeof mockApi>[0]) => {
  const fetchMock = mockApi(replies);
  const queryClient = renderRoutes(
    <>
      <Route path={routes.editTask} element={<EditTaskPage />} />
      <Route path="*" element={null} />
    </>,
    editTaskPath(lunch.key),
    // The list the user came from.
    (client) => seedTaskList(client, [lunch, meeting])
  );
  return {fetchMock, queryClient};
};

test('fills the form with the saved task', async () => {
  renderEdit({[`GET ${taskUrl}`]: {status: 200, body: lunch}});

  expect(await screen.findByLabelText(tPart('taskForm.title'))).toHaveValue(lunch.title);
  expect(screen.getByLabelText(tPart('taskForm.description'))).toHaveValue(lunch.description);
  expect(screen.getByText(lunch.key)).toBeInTheDocument();
});

test('saves the changes, reloads the list and goes back to it', async () => {
  const {fetchMock, queryClient} = renderEdit({
    [`GET ${taskUrl}`]: {status: 200, body: lunch},
    [`PATCH ${taskUrl}`]: {status: 200, body: {...lunch, ...changed}},
    'GET /api/tasks': {status: 200, body: [{...lunch, ...changed}, meeting]},
  });

  fireEvent.change(await screen.findByLabelText(tPart('taskForm.title')), {
    target: {value: changed.title},
  });
  const save = screen.getByRole('button', {name: tPart('taskForm.save')});
  await waitFor(() => expect(save).toBeEnabled());
  fireEvent.click(save);

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
  expect(sentBody(fetchMock, `PATCH ${taskUrl}`)).toEqual(changed);
  expect(queryClient.getQueryData(getListTasksQueryKey())).toEqual([
    {...lunch, ...changed},
    meeting,
  ]);
  expect(await screen.findByText(t('task.saved', {key: lunch.key}))).toBeInTheDocument();
});

const saveChange = async () => {
  fireEvent.change(await screen.findByLabelText(tPart('taskForm.title')), {
    target: {value: changed.title},
  });
  const save = screen.getByRole('button', {name: tPart('taskForm.save')});
  await waitFor(() => expect(save).toBeEnabled());
  fireEvent.click(save);
};

test('a failed save stays in the form and shows an error toast', async () => {
  renderEdit({
    [`GET ${taskUrl}`]: {status: 200, body: lunch},
    [`PATCH ${taskUrl}`]: {status: 500, body: problem(500, 'INTERNAL_ERROR')},
  });

  await saveChange();

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
  expect(currentPath()).toBe(editTaskPath(lunch.key));
});

test('a save the server cannot reach shows an error toast', async () => {
  renderEdit({[`GET ${taskUrl}`]: {status: 200, body: lunch}});

  await saveChange();

  expect(await screen.findByText(t('error.network'))).toBeInTheDocument();
  expect(currentPath()).toBe(editTaskPath(lunch.key));
});

test('fills the form with the task from the server, not the older copy in the list', async () => {
  // Another tab renamed the task after this tab loaded the list.
  const newer = {...lunch, title: 'Renamed in another tab'};
  renderEdit({[`GET ${taskUrl}`]: {status: 200, body: newer}});

  await waitFor(() =>
    expect(screen.getByLabelText(tPart('taskForm.title'))).toHaveValue(newer.title)
  );
});

test('a task that does not exist shows "not found"', async () => {
  renderEdit({[`GET ${taskUrl}`]: {status: 404, body: problem(404, 'TASK_NOT_FOUND')}});

  expect(await screen.findByRole('heading', {name: t('notFound.task.title')})).toBeInTheDocument();
  expect(screen.queryByLabelText(tPart('taskForm.title'))).not.toBeInTheDocument();
});

test('a slash in the key stays in the path of the task, it never reaches another endpoint', async () => {
  const fetchMock = mockApi({
    'GET /api/tasks/..%2F..%2Flogout': {status: 404, body: problem(404, 'NOT_FOUND')},
  });

  renderRoutes(
    <>
      <Route path={routes.editTask} element={<EditTaskPage />} />
      <Route path="*" element={null} />
    </>,
    '/tasks/..%2F..%2Flogout/edit'
  );

  expect(await screen.findByRole('heading', {name: t('notFound.task.title')})).toBeInTheDocument();
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/tasks/..%2F..%2Flogout']);
});
