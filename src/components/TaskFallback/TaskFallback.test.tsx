import {fireEvent, render, screen} from '@testing-library/react';
import {ApiError} from '@/api/fetcher';
import {problem} from '@/test/api';
import {t} from '@/test/i18n';
import {TaskFallback} from './TaskFallback';

const TASK_KEY = 'ZEN00099';

const renderFallback = (error: unknown) => {
  const handlers = {onRetry: jest.fn(), onBack: jest.fn()};
  render(<TaskFallback taskKey={TASK_KEY} error={error} {...handlers} />);
  return handlers;
};

test('shows loading without an error', () => {
  renderFallback(null);

  expect(screen.getByRole('status', {name: t('common.loading')})).toBeInTheDocument();
});

test('shows "not found" with the key for a 404 and leads back to the tasks', () => {
  const {onBack} = renderFallback(new ApiError(404, problem(404, 'TASK_NOT_FOUND')));

  expect(screen.getByRole('heading', {name: t('notFound.task.title')})).toBeInTheDocument();
  expect(screen.getByText(t('notFound.task.text', {key: TASK_KEY}))).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name: t('notFound.backToTasks')}));
  expect(onBack).toHaveBeenCalledTimes(1);
});

test('offers a retry for other errors', () => {
  const {onRetry} = renderFallback(new ApiError(500, problem(500, 'INTERNAL_ERROR')));

  expect(screen.getByRole('alert')).toHaveTextContent(t('error.load'));
  fireEvent.click(screen.getByRole('button', {name: t('common.retry')}));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
