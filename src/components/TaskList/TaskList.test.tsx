import {fireEvent, render, screen, within} from '@testing-library/react';
import type {Task} from '@/api/generated/model';
import {lunch, meeting} from '@/test/fixtures';
import {t} from '@/test/i18n';
import {TaskList} from './TaskList';

const renderList = (tasks: Task[]) => {
  const actions = {onOpen: jest.fn(), onToggle: jest.fn(), onEdit: jest.fn(), onDelete: jest.fn()};
  render(<TaskList tasks={tasks} {...actions} />);
  return actions;
};

const section = (titleKey: string) =>
  screen.getByRole('heading', {name: t(titleKey)}).closest('section') as HTMLElement;

test('splits the tasks into to-do and completed', () => {
  renderList([lunch, meeting]);

  expect(within(section('tasks.todo')).getByText(lunch.title)).toBeInTheDocument();
  expect(within(section('tasks.completed')).getByText(meeting.title)).toBeInTheDocument();
  expect(screen.queryByText(t('tasks.empty.title'))).not.toBeInTheDocument();
});

test('shows the empty state without open tasks, and completed tasks below it', () => {
  renderList([meeting]);

  expect(screen.getByText(t('tasks.empty.title'))).toBeInTheDocument();
  expect(screen.queryByRole('heading', {name: t('tasks.todo')})).not.toBeInTheDocument();
  expect(within(section('tasks.completed')).getByText(meeting.title)).toBeInTheDocument();
});

test('shows only the empty state without any tasks', () => {
  renderList([]);

  expect(screen.getByText(t('tasks.empty.title'))).toBeInTheDocument();
  expect(screen.queryByRole('heading', {name: t('tasks.completed')})).not.toBeInTheDocument();
});

test('passes the task to the actions', () => {
  const {onToggle} = renderList([lunch, meeting]);

  fireEvent.click(screen.getByRole('checkbox', {name: t('task.toggle', {title: meeting.title})}));

  expect(onToggle).toHaveBeenCalledWith(meeting);
});
