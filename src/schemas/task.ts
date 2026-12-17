import type {TFunction} from 'i18next';
import {z} from 'zod';
import {optionalText, requiredText, withMaxLength} from './fields';

export const TITLE_MAX_LENGTH = 255;

export const DESCRIPTION_MAX_LENGTH = 10000;

export const taskSchema = (t: TFunction) =>
  z.object({
    title: withMaxLength(requiredText(t), TITLE_MAX_LENGTH, t),
    description: withMaxLength(optionalText(), DESCRIPTION_MAX_LENGTH, t),
  });

export type TaskValues = z.output<ReturnType<typeof taskSchema>>;
