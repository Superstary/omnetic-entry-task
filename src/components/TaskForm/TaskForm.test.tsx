import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {ApiError} from '@/api/fetcher';
import {EMPTY_TASK} from '@/pages/NewTaskPage/constants';
import {TITLE_MAX_LENGTH} from '@/schemas/task';
import {problem} from '@/test/api';
import {t, tPart} from '@/test/i18n';
import {TaskForm} from './TaskForm';
import type {TaskFormProps} from './types';

const saved = {title: 'Lunch with Eddie', description: 'At noon'};

const renderForm = async (
  mode: 'create' | 'edit',
  onSubmit: TaskFormProps['onSubmit'] = jest.fn()
) => {
  const onBack = jest.fn();
  render(
    <TaskForm
      mode={mode}
      defaultValues={mode === 'edit' ? saved : EMPTY_TASK}
      onSubmit={onSubmit}
      onBack={onBack}
    />
  );
  // The schema validates asynchronously: let the first check (isValid) finish.
  await act(() => Promise.resolve());
  const submitKey = mode === 'edit' ? 'taskForm.save' : 'taskForm.create';
  return {
    onSubmit,
    onBack,
    title: screen.getByLabelText(tPart('taskForm.title')),
    description: screen.getByLabelText(tPart('taskForm.description')),
    submit: screen.getByRole('button', {name: tPart(submitKey)}),
  };
};

const fill = (field: HTMLElement, value: string) => fireEvent.change(field, {target: {value}});

describe('create', () => {
  test('Create stays disabled until the name is filled (whitespace does not count)', async () => {
    const {title, submit} = await renderForm('create');

    expect(submit).toBeDisabled();
    fill(title, '   ');
    await waitFor(() => expect(submit).toBeDisabled());
    fill(title, 'New one');
    await waitFor(() => expect(submit).toBeEnabled());
  });

  test('the name cannot be longer than the backend accepts', async () => {
    const {title} = await renderForm('create');

    expect(title).toHaveAttribute('maxLength', String(TITLE_MAX_LENGTH));
  });

  test('submits trimmed values; Cancel goes back', async () => {
    const {onSubmit, onBack, title, description, submit} = await renderForm('create');

    fill(title, '  New one ');
    fill(description, ' Details ');
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({title: 'New one', description: 'Details'})
    );

    fireEvent.click(screen.getByRole('button', {name: t('taskForm.cancel')}));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('shows a field error of a rejected submit on its field', async () => {
    const blank = {field: 'title', code: 'IS_BLANK', message: 'Blank.'};
    const {title, submit} = await renderForm('create', () =>
      Promise.reject(new ApiError(422, problem(422, 'VALIDATION_FAILED', [blank])))
    );

    fill(title, 'New one');
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    await waitFor(() => expect(title).toHaveAccessibleDescription(t('error.field.IS_BLANK')));
    expect(title).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('edit', () => {
  test('whitespace around the values does not count as a change', async () => {
    const {title, description, submit} = await renderForm('edit');

    fill(title, `${saved.title} `);
    fill(description, `  ${saved.description}`);

    await act(() => Promise.resolve());
    expect(submit).toBeDisabled();

    fill(title, `${saved.title}!`);
    await waitFor(() => expect(submit).toBeEnabled());
  });

  test('Save is disabled until values differ from the saved ones; reverting re-disables it', async () => {
    const {description, submit} = await renderForm('edit');

    expect(submit).toBeDisabled();
    fill(description, 'At one');
    await waitFor(() => expect(submit).toBeEnabled());
    fill(description, saved.description);
    await waitFor(() => expect(submit).toBeDisabled());
  });

  test('Save stays disabled when the changed form is invalid', async () => {
    const {title, submit} = await renderForm('edit');

    fill(title, '');
    await waitFor(() => expect(submit).toBeDisabled());
  });

  test('Save submits the changed values', async () => {
    const {onSubmit, description, submit} = await renderForm('edit');

    fill(description, 'At one');
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({...saved, description: 'At one'}));
  });

  test('Discard restores the saved values', async () => {
    const {title, description, submit} = await renderForm('edit');

    fill(title, 'Other');
    fill(description, 'Other');
    fireEvent.click(screen.getByRole('button', {name: t('taskForm.discard')}));

    await waitFor(() => expect(title).toHaveValue(saved.title));
    expect(description).toHaveValue(saved.description);
    expect(submit).toBeDisabled();
  });
});
