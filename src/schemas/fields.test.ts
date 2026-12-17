import i18n from '@/i18n/i18n';
import {t} from '@/test/i18n';
import {
  optionalText,
  requiredSecret,
  requiredText,
  withLength,
  withMaxLength,
  withMinLength,
} from './fields';

const LIMITS = {min: 3, max: 5};

const firstError = (result: {success: boolean; error?: {issues: {message: string}[]}}) =>
  result.error?.issues[0]?.message;

test('requiredText trims the value and rejects whitespace only', () => {
  const field = requiredText(i18n.t);

  expect(field.parse('  Lunch ')).toBe('Lunch');
  expect(firstError(field.safeParse('   '))).toBe(t('form.required'));
  expect(firstError(field.safeParse(''))).toBe(t('form.required'));
});

test('requiredSecret keeps the value exactly as typed', () => {
  const field = requiredSecret(i18n.t);

  expect(field.parse(' pass word ')).toBe(' pass word ');
  expect(firstError(field.safeParse(''))).toBe(t('form.required'));
});

test('optionalText may stay empty and is trimmed', () => {
  expect(optionalText().parse('')).toBe('');
  expect(optionalText().parse('  Details ')).toBe('Details');
});

test('length limits count the trimmed value', () => {
  const min = withMinLength(requiredText(i18n.t), LIMITS.min, i18n.t);
  const max = withMaxLength(requiredText(i18n.t), LIMITS.max, i18n.t);

  expect(firstError(min.safeParse(` ${'a'.repeat(LIMITS.min - 1)} `))).toBe(
    t('form.minLength', {count: LIMITS.min})
  );
  expect(max.parse(` ${'a'.repeat(LIMITS.max)} `)).toBe('a'.repeat(LIMITS.max));
  expect(firstError(max.safeParse('a'.repeat(LIMITS.max + 1)))).toBe(
    t('form.maxLength', {count: LIMITS.max})
  );
});

test('an empty value reports "required", not a length', () => {
  const field = withLength(requiredText(i18n.t), LIMITS, i18n.t);

  expect(firstError(field.safeParse(''))).toBe(t('form.required'));
  expect(field.parse('a'.repeat(LIMITS.min))).toBe('a'.repeat(LIMITS.min));
});
