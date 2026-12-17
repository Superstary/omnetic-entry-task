import i18n from '@/i18n/i18n';
import {t} from '@/test/i18n';
import {DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH, taskSchema} from './task';

test('trims the title and the description', () => {
  expect(taskSchema(i18n.t).parse({title: '  Lunch ', description: ' At noon '})).toEqual({
    title: 'Lunch',
    description: 'At noon',
  });
});

test('the description may stay empty, the title may not', () => {
  const result = taskSchema(i18n.t).safeParse({title: '  ', description: ''});

  expect(result.error?.issues.map(({path, message}) => [path[0], message])).toEqual([
    ['title', t('form.required')],
  ]);
});

test('the title may be as long as the backend accepts, not longer', () => {
  const schema = taskSchema(i18n.t);

  expect(schema.safeParse({title: 'a'.repeat(TITLE_MAX_LENGTH), description: ''}).success).toBe(
    true
  );
  expect(
    schema.safeParse({title: 'a'.repeat(TITLE_MAX_LENGTH + 1), description: ''}).error?.issues[0]
      ?.message
  ).toBe(t('form.maxLength', {count: TITLE_MAX_LENGTH}));
});

test('the title is checked after trimming', () => {
  const title = 'a'.repeat(TITLE_MAX_LENGTH);

  expect(taskSchema(i18n.t).parse({title: `  ${title}  `, description: ''}).title).toBe(title);
});

test('the description may be as long as the backend accepts, not longer', () => {
  const schema = taskSchema(i18n.t);

  expect(
    schema.safeParse({title: 'Lunch', description: 'a'.repeat(DESCRIPTION_MAX_LENGTH)}).success
  ).toBe(true);
  expect(
    schema.safeParse({title: 'Lunch', description: 'a'.repeat(DESCRIPTION_MAX_LENGTH + 1)}).error
      ?.issues[0]?.message
  ).toBe(t('form.maxLength', {count: DESCRIPTION_MAX_LENGTH}));
});
