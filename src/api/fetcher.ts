// The fetch function every generated API call goes through (see orval.config.ts).

/** A non-2xx response. `body` is the parsed JSON error: a Problem (RFC 9457). */
export class ApiError<TBody = unknown> extends Error {
  constructor(
    readonly status: number,
    readonly body: TBody
  ) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const apiFetch = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(url, {
    ...options,
    // The session cookie authenticates the user. The API is on the same origin (Vite proxy).
    credentials: 'same-origin',
    headers: {Accept: 'application/json', ...options.headers},
  });
  const body = await parseBody(response);

  if (!response.ok) {
    throw new ApiError(response.status, body);
  }

  return body as T;
};

// Orval uses this as the error type of the generated hooks, e.g. ApiError<ErrorResponse>.
export type ErrorType<TBody> = ApiError<TBody>;
