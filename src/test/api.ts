import type {FieldError, Problem} from '@/api/generated/model';

type Reply = {status: number; body?: unknown};
type FetchMock = jest.Mock<Promise<Response>, [string, RequestInit?]>;

export const response = ({status, body}: Reply): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body)),
  }) as Response;

export const problem = (status: number, code: string, errors?: FieldError[]): Problem => ({
  type: 'about:blank',
  title: '',
  status,
  code,
  ...(errors ? {errors} : {}),
});

/**
 * Answers requests by `"<METHOD> <url>"` (e.g. `"GET /api/me"`). A function reply is asked on every
 * request, for answers that change during a test (an expired session). It may return a promise, to
 * check the UI while a request runs. An unknown request fails.
 */
export const mockApi = (
  replies: Record<string, Reply | (() => Reply | Promise<Reply>)>
): FetchMock => {
  const fetchMock: FetchMock = jest.fn((url: string, init?: RequestInit) => {
    const request = `${init?.method ?? 'GET'} ${url}`;
    const reply = replies[request];
    if (!reply) {
      return Promise.reject(new Error(`Unexpected request: ${request}`));
    }
    return Promise.resolve(typeof reply === 'function' ? reply() : reply).then(response);
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

export const wasSent = (fetchMock: FetchMock, request: string): boolean =>
  fetchMock.mock.calls.some(([url, init]) => `${init?.method ?? 'GET'} ${url}` === request);

export const sentBody = (fetchMock: FetchMock, request: string): unknown => {
  const call = fetchMock.mock.calls.find(
    ([url, init]) => `${init?.method ?? 'GET'} ${url}` === request
  );
  if (!call) {
    throw new Error(`Not sent: ${request}`);
  }
  return JSON.parse(String(call[1]?.body));
};

/**
 * Every request waits until the returned `finish` answers it, so a test can check the UI before the
 * server answers (pending state, disabled buttons). A reply given before the request is sent
 * answers it as soon as it comes.
 */
export const mockPendingFetch = () => {
  let pending: ((value: Response) => void) | undefined;
  let early: Reply | undefined;
  global.fetch = jest.fn(
    () =>
      new Promise<Response>((resolve) => {
        if (early) {
          resolve(response(early));
          early = undefined;
        } else {
          pending = resolve;
        }
      })
  ) as unknown as typeof fetch;
  return (reply: Reply) => {
    if (pending) {
      pending(response(reply));
      pending = undefined;
    } else {
      early = reply;
    }
  };
};
