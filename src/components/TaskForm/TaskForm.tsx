import {zodResolver} from '@hookform/resolvers/zod';
import {useForm, useWatch} from 'react-hook-form';
import {useTranslation} from 'react-i18next';
import IconForward from '@/assets/icons/icon-forward.svg?react';
import {showApiErrors} from '@/api/formErrors';
import {Button} from '@/components/ui/Button';
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/Form';
import {Input} from '@/components/ui/Input';
import {Textarea} from '@/components/ui/Textarea';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  taskSchema,
  type TaskValues,
} from '@/schemas/task';
import type {TaskFormProps} from './types';

const TASK_FIELDS = ['title', 'description'] as const satisfies readonly (keyof TaskValues)[];

export const TaskForm = ({mode, defaultValues, onSubmit, onBack}: TaskFormProps) => {
  const {t} = useTranslation();
  const schema = taskSchema(t);
  const form = useForm<TaskValues>({defaultValues, resolver: zodResolver(schema)});
  const {isValid, isSubmitting} = form.formState;
  // The values are saved trimmed, so whitespace around them is not a change (isDirty would count it).
  const values = useWatch({control: form.control});
  const changed = TASK_FIELDS.some(
    (field) => (values[field] ?? '').trim() !== defaultValues[field].trim()
  );

  const isCreate = mode === 'create';
  const submitDisabled = !isValid || !changed || isSubmitting;
  const submitLabel = t(isCreate ? 'taskForm.create' : 'taskForm.save');

  const discard = () => form.reset();

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      showApiErrors(error, form.setError, schema.keyof().options, t);
    }
  });

  return (
    <Form {...form}>
      <form noValidate onSubmit={submit}>
        <FormField
          control={form.control}
          name="title"
          render={({field}) => (
            <FormItem>
              <FormLabel required>{t('taskForm.title')}</FormLabel>
              <FormControl>
                <Input maxLength={TITLE_MAX_LENGTH} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({field}) => (
            <FormItem>
              <FormLabel>{t('taskForm.description')}</FormLabel>
              <FormControl>
                <Textarea maxLength={DESCRIPTION_MAX_LENGTH} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {isCreate ? (
            <Button type="button" variant="ghost" onClick={onBack}>
              {t('taskForm.cancel')}
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={discard}>
              {t('taskForm.discard')}
            </Button>
          )}
          <Button type="submit" disabled={submitDisabled}>
            {submitLabel}
            <IconForward className="size-4" />
          </Button>
        </div>
      </form>
    </Form>
  );
};
