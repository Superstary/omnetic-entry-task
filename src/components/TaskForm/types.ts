import type {TaskValues} from '@/schemas/task';

export type TaskFormProps = {
  mode: 'create' | 'edit';
  defaultValues: TaskValues;
  /** Gets the parsed (trimmed) values. A rejected promise is shown by the form: field errors on the fields, others as a toast. */
  onSubmit: (values: TaskValues) => void | Promise<void>;
  onBack: () => void;
};
