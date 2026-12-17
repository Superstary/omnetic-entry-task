import type {TFunction} from 'i18next';
import {z} from 'zod';
import {requiredSecret, requiredText, withLength} from './fields';

export const CREDENTIALS_LENGTH = {
  username: {min: 3, max: 180},
  password: {min: 8, max: 4096},
} as const;

/**
 * Password rules of a new account, the same as the backend checks (App\Validator\PasswordRules).
 * A special character is anything that is not a letter, a digit or whitespace.
 */
export const PASSWORD_RULES = {
  uppercase: /\p{Lu}/u,
  digit: /[0-9]/,
  special: /[^\p{L}\p{N}\s]/u,
} as const;

const withPasswordRules = (field: z.ZodString, t: TFunction) =>
  field
    .regex(PASSWORD_RULES.uppercase, t('form.password.uppercase'))
    .regex(PASSWORD_RULES.digit, t('form.password.digit'))
    .regex(PASSWORD_RULES.special, t('form.password.special'));

export const loginSchema = (t: TFunction) =>
  z.object({
    username: requiredText(t),
    password: requiredSecret(t),
  });

export const registerSchema = (t: TFunction) =>
  z.object({
    username: withLength(requiredText(t), CREDENTIALS_LENGTH.username, t),
    password: withPasswordRules(withLength(requiredSecret(t), CREDENTIALS_LENGTH.password, t), t),
  });

export type CredentialsSchema = ReturnType<typeof loginSchema>;

export type Credentials = z.output<CredentialsSchema>;
