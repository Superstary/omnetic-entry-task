import type {TFunction} from 'i18next';
import {ApiError} from '@/api/fetcher';
import type {FieldError, Problem} from '@/api/generated/model';

const isProblem = (body: unknown): body is Problem =>
  typeof body === 'object' &&
  body !== null &&
  typeof (body as Problem).code === 'string' &&
  typeof (body as Problem).status === 'number';

/** The RFC 9457 problem of a failed API call, or undefined for network errors and other exceptions. */
export const getProblem = (error: unknown): Problem | undefined =>
  error instanceof ApiError && isProblem(error.body) ? error.body : undefined;

export const errorStatus = (error: unknown): number | undefined =>
  error instanceof ApiError ? error.status : undefined;

export const getFieldErrors = (error: unknown): FieldError[] => getProblem(error)?.errors ?? [];

export const errorMessage = (error: unknown, t: TFunction): string => {
  if (!(error instanceof ApiError)) {
    return t('error.network');
  }
  const code = getProblem(error)?.code;
  const key = `error.code.${code}`;
  return code && t(key) !== key ? t(key) : t('error.generic');
};

export const fieldErrorMessage = (fieldError: FieldError, t: TFunction): string => {
  const key = `error.field.${fieldError.code}`;
  return t(key) !== key ? t(key) : fieldError.message;
};
