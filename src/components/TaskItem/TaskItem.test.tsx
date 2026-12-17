import {fireEvent, render, screen} from '@testing-library/react';
import type {Task} from '@/api/generated/model';
import {lunch, meeting} from '@/test/fixtures';
import {t} from '@/test/i18n';
import {TaskItem} from './TaskItem';

const renderItem = (task: Task = lunch, busy = false) => {
  const handlers = {onOpen: jest.fn(), onToggle: jest.fn(), onEdit: jest.fn(), onDelete: jest.fn()};
  render(
    <ul>
      <TaskItem task={task} busy={busy} {...handlers} />
    </ul>
  );
  return handlers;
};

/** Opens the quick actions menu (Radix opens it on keyboard, jsdom has no pointer events). */
const openQuickActions = () =>
  fireEvent.keyDown(screen.getByRole('button', {name: t('task.more')}), {key: 'Enter'});

test('clicking the task opens its detail', () => {
  const {onOpen, onToggle} = renderItem();

  fireEvent.click(screen.getByRole('button', {name: new RegExp(lunch.title)}));

  expect(onOpen).toHaveBeenCalledWith(lunch);
  expect(onToggle).not.toHaveBeenCalled();
});

test('the checkbox toggles without opening the detail', () => {
  const {onOpen, onToggle} = renderItem();

  fireEvent.click(screen.getByRole('checkbox', {name: t('task.toggle', {title: lunch.title})}));

  expect(onToggle).toHaveBeenCalledWith(lunch);
  expect(onOpen).not.toHaveBeenCalled();
});

test('quick actions complete, edit and delete the task', () => {
  const {onToggle, onEdit, onDelete, onOpen} = renderItem();
  const select = (key: string) => {
    openQuickActions();
    fireEvent.click(screen.getByRole('menuitem', {name: t(key)}));
  };

  select('task.complete');
  select('task.edit');
  select('task.delete');

  expect(onToggle).toHaveBeenCalledWith(lunch);
  expect(onEdit).toHaveBeenCalledWith(lunch);
  expect(onDelete).toHaveBeenCalledWith(lunch);
  expect(onOpen).not.toHaveBeenCalled();
});

test('quick actions of a completed task offer to mark it as incomplete', () => {
  renderItem(meeting);

  openQuickActions();

  expect(screen.getByRole('menuitem', {name: t('task.markIncomplete')})).toBeInTheDocument();
  expect(screen.queryByRole('menuitem', {name: t('task.complete')})).not.toBeInTheDocument();
});

test('while a request of the task runs, it cannot be toggled or deleted again', () => {
  const {onToggle, onDelete, onEdit} = renderItem(lunch, true);

  const checkbox = screen.getByRole('checkbox', {name: t('task.toggle', {title: lunch.title})});
  expect(checkbox).toBeDisabled();
  fireEvent.click(checkbox);

  openQuickActions();
  expect(screen.getByRole('menuitem', {name: t('task.complete')})).toHaveAttribute(
    'aria-disabled',
    'true'
  );
  expect(screen.getByRole('menuitem', {name: t('task.delete')})).toHaveAttribute(
    'aria-disabled',
    'true'
  );
  fireEvent.click(screen.getByRole('menuitem', {name: t('task.delete')}));
  fireEvent.click(screen.getByRole('menuitem', {name: t('task.edit')}));

  expect(onToggle).not.toHaveBeenCalled();
  expect(onDelete).not.toHaveBeenCalled();
  expect(onEdit).toHaveBeenCalledWith(lunch);
});
