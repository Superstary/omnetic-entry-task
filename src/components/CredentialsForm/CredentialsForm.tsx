import {zodResolver} from '@hookform/resolvers/zod';
import {useForm} from 'react-hook-form';
import {useTranslation} from 'react-i18next';
import IconForward from '@/assets/icons/icon-forward.svg?react';
import {showApiErrors} from '@/api/formErrors';
import {PasswordInput} from '@/components/PasswordInput/PasswordInput';
import {Button} from '@/components/ui/Button';
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/Form';
import {Input} from '@/components/ui/Input';
import type {Credentials} from '@/schemas/auth';
import type {CredentialsFormProps} from './types';

export const CredentialsForm = ({
  submitLabel,
  passwordAutoComplete,
  schema,
  onSubmit,
}: CredentialsFormProps) => {
  const {t} = useTranslation();
  const form = useForm<Credentials>({
    defaultValues: {username: '', password: ''},
    resolver: zodResolver(schema),
  });

  const submit = form.handleSubmit(async (credentials) => {
    try {
      await onSubmit(credentials);
    } catch (error) {
      showApiErrors(error, form.setError, schema.keyof().options, t);
    }
  });

  return (
    <Form {...form}>
      <form noValidate onSubmit={submit}>
        <FormField
          control={form.control}
          name="username"
          render={({field}) => (
            <FormItem>
              <FormLabel required>{t('auth.username')}</FormLabel>
              <FormControl>
                <Input autoComplete="username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({field}) => (
            <FormItem>
              <FormLabel required>{t('auth.password')}</FormLabel>
              <FormControl>
                <PasswordInput autoComplete={passwordAutoComplete} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {submitLabel}
          <IconForward className="size-4" />
        </Button>
      </form>
    </Form>
  );
};
