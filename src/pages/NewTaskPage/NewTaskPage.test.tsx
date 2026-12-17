import {fireEvent, screen, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {getListTasksQueryKey} from '@/api/generated/tasks/tasks';
import {routes} from '@/routes';
import {mockApi, problem, sentBody, wasSent} from '@/test/api';
import {lunch, meeting} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes, seedTaskList} from '@/test/render';
import NewTaskPage from './NewTaskPage';

const renderNewTask = (createReply: {status: number; body?: unknown}) => {
  const fetchMock = mockApi({
    'POST /api/tasks': createReply,
    'GET /api/tasks': {status: 200, body: [meeting, lunch]},
  });
  const queryClient = renderRoutes(
    <>
      <Route path={routes.newTask} element={<NewTaskPage />} />
      <Route path="*" element={null} />
    </>,
    routes.newTask,
    // The list the user came from.
    (client) => seedTaskList(client, [meeting])
  );
  return {fetchMock, queryClient};
};

const fillAndCreate = async () => {
  fireEvent.change(screen.getByLabelText(tPart('taskForm.title')), {
    target: {value: lunch.title},
  });
  fireEvent.change(screen.getByLabelText(tPart('taskForm.description')), {
    target: {value: lunch.description},
  });
  const create = screen.getByRole('button', {name: tPart('taskForm.create')});
  await waitFor(() => expect(create).toBeEnabled());
  fireEvent.click(create);
};

test('creates the task, reloads the list and goes back to it', async () => {
  const {fetchMock, queryClient} = renderNewTask({status: 201, body: lunch});

  await fillAndCreate();

  await waitFor(() => expect(currentPath()).toBe(routes.tasks));
  expect(queryClient.getQueryData(getListTasksQueryKey())).toEqual([meeting, lunch]);
  expect(sentBody(fetchMock, 'POST /api/tasks')).toEqual({
    title: lunch.title,
    description: lunch.description,
  });
});

test('an invalid task stays in the form with the error on its field', async () => {
  const blank = {field: 'title', code: 'IS_BLANK', message: 'Blank.'};
  renderNewTask({status: 422, body: problem(422, 'VALIDATION_FAILED', [blank])});

  await fillAndCreate();

  await waitFor(() =>
    expect(screen.getByLabelText(tPart('taskForm.title'))).toHaveAccessibleDescription(
      t('error.field.IS_BLANK')
    )
  );
  expect(currentPath()).toBe(routes.newTask);
});

test('Cancel goes back without creating anything', () => {
  const {fetchMock} = renderNewTask({status: 201, body: lunch});

  fireEvent.click(screen.getByRole('button', {name: t('taskForm.cancel')}));

  expect(currentPath()).toBe(routes.tasks);
  expect(wasSent(fetchMock, 'POST /api/tasks')).toBe(false);
});
