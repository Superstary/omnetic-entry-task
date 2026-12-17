import {createContext, useContext, useId, type ComponentProps} from 'react';
import {Label as LabelPrimitive, Slot} from 'radix-ui';
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import {Label} from '@/components/ui/Label';
import {cn} from '@/lib/utils';

const Form = FormProvider;

type FormFieldContextValue = {name: string};

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldContext.Provider value={{name: props.name}}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

type FormItemContextValue = {id: string};

const FormItemContext = createContext<FormItemContextValue | null>(null);

function useFormField() {
  const fieldContext = useContext(FormFieldContext);
  const itemContext = useContext(FormItemContext);
  const {getFieldState} = useFormContext();
  const formState = useFormState({name: fieldContext?.name});

  if (!fieldContext || !itemContext) {
    throw new Error('useFormField should be used within <FormField> and <FormItem>');
  }

  const {id} = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formMessageId: `${id}-form-item-message`,
    ...getFieldState(fieldContext.name, formState),
  };
}

function FormItem({className, ...props}: ComponentProps<'div'>) {
  const id = useId();

  return (
    <FormItemContext.Provider value={{id}}>
      <div data-slot="form-item" className={cn('mb-4', className)} {...props} />
    </FormItemContext.Provider>
  );
}

function FormLabel(props: ComponentProps<typeof LabelPrimitive.Root> & {required?: boolean}) {
  const {formItemId} = useFormField();

  return <Label data-slot="form-label" htmlFor={formItemId} {...props} />;
}

function FormControl(props: ComponentProps<typeof Slot.Root>) {
  const {error, formItemId, formMessageId} = useFormField();

  return (
    <Slot.Root
      data-slot="form-control"
      id={formItemId}
      aria-describedby={error ? formMessageId : undefined}
      aria-invalid={!!error}
      {...props}
    />
  );
}

function FormMessage({className, children, ...props}: ComponentProps<'p'>) {
  const {error, formMessageId} = useFormField();
  const body = error ? String(error.message ?? '') : children;

  if (!body) {
    return null;
  }

  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      className={cn('mt-1 text-xs leading-normal text-danger', className)}
      {...props}
    >
      {body}
    </p>
  );
}

export {Form, FormField, FormItem, FormLabel, FormControl, FormMessage, useFormField};
