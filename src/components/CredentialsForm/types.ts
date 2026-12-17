import type {Credentials, CredentialsSchema} from '@/schemas/auth';

export type CredentialsFormProps = {
  submitLabel: string;
  passwordAutoComplete: 'current-password' | 'new-password';
  schema: CredentialsSchema;
  onSubmit: (credentials: Credentials) => void | Promise<void>;
};
