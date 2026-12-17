import type {TFunction} from 'i18next';
import {z} from 'zod';

export const requiredText = (t: TFunction) => z.string().trim().min(1, t('form.required'));

export const requiredSecret = (t: TFunction) => z.string().min(1, t('form.required'));

export const optionalText = () => z.string().trim();

export const withMinLength = (field: z.ZodString, min: number, t: TFunction) =>
  field.min(min, t('form.minLength', {count: min}));

export const withMaxLength = (field: z.ZodString, max: number, t: TFunction) =>
  field.max(max, t('form.maxLength', {count: max}));

export const withLength = (
  field: z.ZodString,
  {min, max}: {min: number; max: number},
  t: TFunction
) => withMaxLength(withMinLength(field, min, t), max, t);
