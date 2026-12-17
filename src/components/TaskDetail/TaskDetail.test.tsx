import {fireEvent, render, screen} from '@testing-library/react';
import type {Task} from '@/api/generated/model';
import {lunch} from '@/test/fixtures';
import {t, tPart} from '@/test/i18n';
import {TaskDetail} from './TaskDetail';

const renderDetail = (task: Task = lunch, busy = false) => {
  const handlers = {onBack: jest.fn(), onEdit: jest.fn(), onToggle: jest.fn(), onDelete: jest.fn()};
  render(<TaskDetail task={task} busy={busy} {...handlers} />);
  return handlers;
};

test('shows the task in full length, the description with its line breaks', () => {
  renderDetail();

  expect(screen.getByRole('heading', {name: lunch.title})).toBeInTheDocument();
  expect(screen.getByText(lunch.key)).toBeInTheDocument();
  expect(screen.getByText(lunch.description, {normalizer: (text) => text})).toBeInTheDocument();
});

test('says when there is no description', () => {
  renderDetail({...lunch, description: ''});

  expect(screen.getByText(t('taskDetail.noDescription'))).toBeInTheDocument();
});

test('the actions call their handlers', () => {
  const {onBack, onEdit, onToggle, onDelete} = renderDetail();

  fireEvent.click(screen.getByRole('button', {name: t('common.back')}));
  fireEvent.click(screen.getByRole('button', {name: tPart('taskDetail.edit')}));
  fireEvent.click(screen.getByRole('checkbox', {name: t('taskDetail.markCompleted')}));
  fireEvent.click(screen.getByRole('button', {name: t('task.delete')}));

  expect(onBack).toHaveBeenCalledTimes(1);
  expect(onEdit).toHaveBeenCalledTimes(1);
  expect(onToggle).toHaveBeenCalledTimes(1);
  expect(onDelete).toHaveBeenCalledTimes(1);
});

test('a completed task is checked and offers to mark it as incomplete', () => {
  renderDetail({...lunch, completed: true});

  expect(screen.getByRole('checkbox', {name: t('task.markIncomplete')})).toBeChecked();
});

test('while a request of the task runs, it cannot be toggled or deleted again', () => {
  renderDetail(lunch, true);

  expect(screen.getByRole('checkbox', {name: t('taskDetail.markCompleted')})).toBeDisabled();
  expect(screen.getByRole('button', {name: t('task.delete')})).toBeDisabled();
  expect(screen.getByRole('button', {name: tPart('taskDetail.edit')})).toBeEnabled();
});
