import {ApiError} from '@/api/fetcher';
import {problem} from '@/test/api';
import {createQueryClient} from './queryClient';

const retry = createQueryClient().getDefaultOptions().queries?.retry as (
  failureCount: number,
  error: unknown
) => boolean;

test('does not retry client errors: they would fail again', () => {
  expect(retry(0, new ApiError(401, problem(401, 'UNAUTHENTICATED')))).toBe(false);
  expect(retry(0, new ApiError(404, problem(404, 'TASK_NOT_FOUND')))).toBe(false);
});

test('retries server and network errors twice', () => {
  const serverError = new ApiError(500, problem(500, 'INTERNAL_ERROR'));

  expect(retry(0, serverError)).toBe(true);
  expect(retry(1, new TypeError('Failed to fetch'))).toBe(true);
  expect(retry(2, serverError)).toBe(false);
});
