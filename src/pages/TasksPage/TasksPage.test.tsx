import {fireEvent, screen, waitFor, within} from '@testing-library/react';
import {Route} from 'react-router';
import {AppLayout} from '@/layouts/AppLayout/AppLayout';
import {editTaskPath, routes, taskDetailPath} from '@/routes';
import {mockApi, problem, sentBody, wasSent} from '@/test/api';
import {alice, lunch, meeting} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {currentPath, renderRoutes} from '@/test/render';
import TasksPage from './TasksPage';

const renderTasks = () =>
  renderRoutes(
    <>
      <Route element={<AppLayout />}>
        <Route path={routes.tasks} element={<TasksPage />} />
      </Route>
      <Route path="*" element={null} />
    </>,
    routes.tasks
  );

const mockTasks = (tasksReply: {status: number; body?: unknown} | (() => {status: number})) =>
  mockApi({'GET /api/me': {status: 200, body: alice}, 'GET /api/tasks': tasksReply});

test('greets the user and lists their tasks', async () => {
  mockTasks({status: 200, body: [lunch, meeting]});

  renderTasks();

  expect(
    await screen.findByRole('heading', {name: t('tasks.greeting', {name: alice.username})})
  ).toBeInTheDocument();
  const todo = (await screen.findByRole('heading', {name: t('tasks.todo')})).closest('section');
  const completed = screen.getByRole('heading', {name: t('tasks.completed')}).closest('section');
  expect(within(todo!).getByText(lunch.title)).toBeInTheDocument();
  expect(within(completed!).getByText(meeting.title)).toBeInTheDocument();
});

test('shows loading until the tasks arrive', async () => {
  mockTasks({status: 200, body: [lunch]});

  renderTasks();

  expect(await screen.findByRole('status', {name: t('common.loading')})).toBeInTheDocument();
  expect(await screen.findByText(lunch.title)).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('a failed load shows an error with a retry that loads the tasks again', async () => {
  let reply: {status: number; body?: unknown} = {status: 500, body: problem(500, 'INTERNAL_ERROR')};
  mockTasks(() => reply);

  renderTasks();

  expect(await screen.findByRole('alert')).toHaveTextContent(t('error.load'));
  reply = {status: 200, body: [lunch]};
  fireEvent.click(screen.getByRole('button', {name: t('common.retry')}));

  expect(await screen.findByText(lunch.title)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('Add task opens the new task form', async () => {
  mockTasks({status: 200, body: []});
  renderTasks();

  fireEvent.click(await screen.findByRole('button', {name: tPart('tasks.add')}));

  await waitFor(() => expect(currentPath()).toBe(routes.newTask));
});

test('clicking a task opens its detail', async () => {
  mockTasks({status: 200, body: [lunch]});
  renderTasks();

  fireEvent.click(await screen.findByRole('button', {name: new RegExp(lunch.title)}));

  await waitFor(() => expect(currentPath()).toBe(taskDetailPath(lunch.key)));
});

test('Edit in the quick actions opens the task form', async () => {
  mockTasks({status: 200, body: [lunch]});
  renderTasks();

  fireEvent.keyDown(await screen.findByRole('button', {name: t('task.more')}), {key: 'Enter'});
  fireEvent.click(screen.getByRole('menuitem', {name: t('task.edit')}));

  await waitFor(() => expect(currentPath()).toBe(editTaskPath(lunch.key)));
});

const serverError = {status: 500, body: problem(500, 'INTERNAL_ERROR')};

const renderWithActions = (replies: Parameters<typeof mockApi>[0]) => {
  const fetchMock = mockApi({
    'GET /api/me': {status: 200, body: alice},
    'GET /api/tasks': {status: 200, body: [lunch, meeting]},
    ...replies,
  });
  renderTasks();
  return fetchMock;
};

test('the checkbox marks the task as completed and confirms it with a toast', async () => {
  const fetchMock = renderWithActions({
    [`PATCH /api/tasks/${lunch.key}`]: {status: 200, body: {...lunch, completed: true}},
  });

  fireEvent.click(
    await screen.findByRole('checkbox', {name: t('task.toggle', {title: lunch.title})})
  );

  expect(await screen.findByText(t('task.markedCompleted', {key: lunch.key}))).toBeInTheDocument();
  expect(sentBody(fetchMock, `PATCH /api/tasks/${lunch.key}`)).toEqual({completed: true});
});

test('a failed toggle shows an error toast', async () => {
  renderWithActions({[`PATCH /api/tasks/${lunch.key}`]: serverError});

  fireEvent.click(
    await screen.findByRole('checkbox', {name: t('task.toggle', {title: lunch.title})})
  );

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
});

const deleteLunch = async () => {
  const more = await screen.findAllByRole('button', {name: t('task.more')});
  fireEvent.keyDown(more[0], {key: 'Enter'});
  fireEvent.click(screen.getByRole('menuitem', {name: t('task.delete')}));
};

test('Delete in the quick actions deletes the task and confirms it with a toast', async () => {
  const fetchMock = renderWithActions({[`DELETE /api/tasks/${lunch.key}`]: {status: 204}});

  await deleteLunch();

  expect(await screen.findByText(t('task.deleted', {key: lunch.key}))).toBeInTheDocument();
  expect(wasSent(fetchMock, `DELETE /api/tasks/${lunch.key}`)).toBe(true);
});

test('a failed delete shows an error toast', async () => {
  renderWithActions({[`DELETE /api/tasks/${lunch.key}`]: serverError});

  await deleteLunch();

  expect(await screen.findByText(t('error.generic'))).toBeInTheDocument();
  expect(screen.getByText(lunch.title)).toBeInTheDocument();
});

test('while a task is being toggled, its checkbox waits and the other tasks do not', async () => {
  let answer: (reply: {status: number; body?: unknown}) => void = () => {};
  renderWithActions({
    [`PATCH /api/tasks/${lunch.key}`]: () =>
      new Promise((resolve) => {
        answer = resolve;
      }),
  });
  const lunchCheckbox = await screen.findByRole('checkbox', {
    name: t('task.toggle', {title: lunch.title}),
  });

  fireEvent.click(lunchCheckbox);

  await waitFor(() => expect(lunchCheckbox).toBeDisabled());
  expect(
    screen.getByRole('checkbox', {name: t('task.toggle', {title: meeting.title})})
  ).toBeEnabled();

  answer({status: 200, body: {...lunch, completed: true}});
  await waitFor(() =>
    expect(
      screen.getByRole('checkbox', {name: t('task.toggle', {title: lunch.title})})
    ).toBeEnabled()
  );
});

test('two tasks toggled one after the other both wait for their own request', async () => {
  const answers: Record<string, (reply: {status: number; body?: unknown}) => void> = {};
  const untilAnswered = (key: string) => () =>
    new Promise<{status: number; body?: unknown}>((resolve) => {
      answers[key] = resolve;
    });
  renderWithActions({
    [`PATCH /api/tasks/${lunch.key}`]: untilAnswered(lunch.key),
    [`PATCH /api/tasks/${meeting.key}`]: untilAnswered(meeting.key),
  });
  const checkbox = (title: string) =>
    screen.getByRole('checkbox', {name: t('task.toggle', {title})});
  await screen.findByRole('checkbox', {name: t('task.toggle', {title: lunch.title})});

  fireEvent.click(checkbox(lunch.title));
  await waitFor(() => expect(checkbox(lunch.title)).toBeDisabled());
  fireEvent.click(checkbox(meeting.title));
  await waitFor(() => expect(checkbox(meeting.title)).toBeDisabled());

  // The request of lunch still runs although meeting was toggled after it.
  expect(checkbox(lunch.title)).toBeDisabled();

  answers[meeting.key]({status: 200, body: {...meeting, completed: false}});
  await waitFor(() => expect(checkbox(meeting.title)).toBeEnabled());
  expect(checkbox(lunch.title)).toBeDisabled();

  answers[lunch.key]({status: 200, body: {...lunch, completed: true}});
  await waitFor(() => expect(checkbox(lunch.title)).toBeEnabled());
});
