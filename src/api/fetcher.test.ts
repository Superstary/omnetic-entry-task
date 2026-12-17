import {problem, response} from '@/test/api';
import {ApiError, apiFetch} from './fetcher';

const mockFetch = (reply: Response | string) => {
  const fetchMock = jest.fn(() =>
    Promise.resolve(
      typeof reply === 'string'
        ? ({ok: false, status: 502, text: () => Promise.resolve(reply)} as Response)
        : reply
    )
  );
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

test('sends the session cookie and asks for JSON, keeping the given options', async () => {
  const fetchMock = mockFetch(response({status: 200, body: {}}));

  await apiFetch('/api/tasks', {method: 'POST', headers: {'Content-Type': 'application/json'}});

  expect(fetchMock).toHaveBeenCalledWith('/api/tasks', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
  });
});

test('returns the parsed body of a successful response', async () => {
  const body = {username: 'alice'};
  mockFetch(response({status: 200, body}));

  await expect(apiFetch('/api/me')).resolves.toEqual(body);
});

test('returns undefined for an empty body (204 No Content)', async () => {
  mockFetch(response({status: 204}));

  await expect(apiFetch('/api/tasks/ZEN00001')).resolves.toBeUndefined();
});

test('throws an ApiError with the status and the problem of a failed response', async () => {
  const notFound = problem(404, 'TASK_NOT_FOUND');
  mockFetch(response({status: 404, body: notFound}));

  const error = await apiFetch('/api/tasks/ZEN00099').catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({status: 404, body: notFound});
});

test('keeps a body that is not JSON as text (e.g. a proxy error page)', async () => {
  const page = '<html>Bad gateway</html>';
  mockFetch(page);

  await expect(apiFetch('/api/me')).rejects.toMatchObject({status: 502, body: page});
});
