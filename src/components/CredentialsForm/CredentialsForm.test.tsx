import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {ApiError} from '@/api/fetcher';
import i18n from '@/i18n/i18n';
import {CREDENTIALS_LENGTH, loginSchema, registerSchema} from '@/schemas/auth';
import {problem} from '@/test/api';
import {t, tPart} from '@/test/i18n';
import {CredentialsForm} from './CredentialsForm';
import type {CredentialsFormProps} from './types';

const props = {
  submitLabel: 'Submit credentials',
  passwordAutoComplete: 'current-password',
} as const;

const {username: USERNAME, password: PASSWORD} = CREDENTIALS_LENGTH;

const setup = (overrides: Partial<CredentialsFormProps> = {}) => {
  const onSubmit = jest.fn();
  render(
    <CredentialsForm {...props} schema={loginSchema(i18n.t)} onSubmit={onSubmit} {...overrides} />
  );
  return {
    onSubmit,
    username: screen.getByLabelText(tPart('auth.username')),
    password: screen.getByLabelText(tPart('auth.password')),
    submit: screen.getByRole('button', {name: props.submitLabel}),
  };
};

const fill = (field: HTMLElement, value: string) => fireEvent.change(field, {target: {value}});

test('shows mandatory errors on submit and does not submit', async () => {
  const {onSubmit, username, password, submit} = setup();

  fireEvent.click(submit);

  expect(await screen.findAllByText(t('form.required'))).toHaveLength(2);
  expect(username).toHaveAttribute('aria-invalid', 'true');
  expect(password).toHaveAttribute('aria-invalid', 'true');
  expect(username).toHaveAccessibleDescription(t('form.required'));
  expect(onSubmit).not.toHaveBeenCalled();
});

test('clears the error once the field is filled', async () => {
  const {username, submit} = setup();

  fireEvent.click(submit);
  await screen.findAllByText(t('form.required'));
  fill(username, 'anette');

  await waitFor(() => expect(username).toHaveAttribute('aria-invalid', 'false'));
  expect(screen.getAllByText(t('form.required'))).toHaveLength(1);
});

test('rejects a whitespace-only username and submits trimmed credentials', async () => {
  const {onSubmit, username, password, submit} = setup();

  fill(username, '   ');
  fill(password, 'secret');
  fireEvent.click(submit);
  expect(await screen.findByText(t('form.required'))).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();

  fill(username, '  anette ');
  fireEvent.click(submit);
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({username: 'anette', password: 'secret'})
  );
});

test('with the register schema, too short credentials are not submitted', async () => {
  const {onSubmit, username, password, submit} = setup({schema: registerSchema(i18n.t)});

  fill(username, 'a'.repeat(USERNAME.min - 1));
  fill(password, 'a'.repeat(PASSWORD.min - 1));
  fireEvent.click(submit);

  expect(await screen.findByText(t('form.minLength', {count: USERNAME.min}))).toBeInTheDocument();
  expect(screen.getByText(t('form.minLength', {count: PASSWORD.min}))).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();

  fill(username, 'a'.repeat(USERNAME.min));
  fill(password, 'Aa1!'.padEnd(PASSWORD.min, 'a'));
  fireEvent.click(submit);
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
});

test('with the register schema, too long credentials are not submitted', async () => {
  const {onSubmit, username, password, submit} = setup({schema: registerSchema(i18n.t)});

  fill(username, 'a'.repeat(USERNAME.max + 1));
  fill(password, 'Aa1!'.padEnd(PASSWORD.min, 'a'));
  fireEvent.click(submit);

  expect(await screen.findByText(t('form.maxLength', {count: USERNAME.max}))).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test('with the login schema, no lengths are checked: an old account may not meet them', async () => {
  const {onSubmit, username, password, submit} = setup();

  fill(username, 'a');
  fill(password, 'a');
  fireEvent.click(submit);

  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({username: 'a', password: 'a'}));
});

test('shows a field error of a rejected submit on its field', async () => {
  const taken = {field: 'username', code: 'USERNAME_TAKEN', message: 'Taken.'};
  const {username, password, submit} = setup({
    onSubmit: () => Promise.reject(new ApiError(409, problem(409, 'USERNAME_TAKEN', [taken]))),
  });

  fill(username, 'alice');
  fill(password, 'password123');
  fireEvent.click(submit);

  await waitFor(() =>
    expect(username).toHaveAccessibleDescription(t('error.field.USERNAME_TAKEN'))
  );
  expect(username).toHaveAttribute('aria-invalid', 'true');
});

test('toggles password visibility', () => {
  const {password} = setup();

  expect(password).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', {name: t('auth.showPassword')}));
  expect(password).toHaveAttribute('type', 'text');
  fireEvent.click(screen.getByRole('button', {name: t('auth.hidePassword')}));
  expect(password).toHaveAttribute('type', 'password');
});
