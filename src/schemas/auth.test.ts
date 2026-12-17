import i18n from '@/i18n/i18n';
import {t} from '@/test/i18n';
import {CREDENTIALS_LENGTH, loginSchema, registerSchema} from './auth';

const {username: USERNAME, password: PASSWORD} = CREDENTIALS_LENGTH;
// Meets every password rule and pads to the minimum length.
const validPassword = (length: number) => 'Aa1!'.padEnd(length, 'a');
const valid = {username: 'a'.repeat(USERNAME.min), password: validPassword(PASSWORD.min)};

/** The first message per field of a failed parse, the one the form shows. */
const fieldErrors = (result: ReturnType<ReturnType<typeof registerSchema>['safeParse']>) =>
  Object.fromEntries(
    (result.error?.issues ?? []).toReversed().map((issue) => [issue.path[0], issue.message])
  );

test('login requires both fields and trims only the username', () => {
  const schema = loginSchema(i18n.t);

  expect(schema.parse({username: ' alice ', password: ' secret '})).toEqual({
    username: 'alice',
    password: ' secret ',
  });
  expect(fieldErrors(schema.safeParse({username: ' ', password: ''}))).toEqual({
    username: t('form.required'),
    password: t('form.required'),
  });
});

test('login does not check the lengths of a new account', () => {
  expect(loginSchema(i18n.t).safeParse({username: 'a', password: 'a'}).success).toBe(true);
});

test('register accepts credentials within the backend limits', () => {
  expect(registerSchema(i18n.t).parse(valid)).toEqual(valid);
});

test('register rejects credentials shorter than the backend allows', () => {
  const result = registerSchema(i18n.t).safeParse({
    username: 'a'.repeat(USERNAME.min - 1),
    password: validPassword(PASSWORD.min - 1),
  });

  expect(fieldErrors(result)).toEqual({
    username: t('form.minLength', {count: USERNAME.min}),
    password: t('form.minLength', {count: PASSWORD.min}),
  });
});

test('register rejects credentials longer than the backend allows', () => {
  const result = registerSchema(i18n.t).safeParse({
    username: 'a'.repeat(USERNAME.max + 1),
    password: validPassword(PASSWORD.max + 1),
  });

  expect(fieldErrors(result)).toEqual({
    username: t('form.maxLength', {count: USERNAME.max}),
    password: t('form.maxLength', {count: PASSWORD.max}),
  });
});

test('register trims the username', () => {
  expect(registerSchema(i18n.t).parse({...valid, username: '  alice  '}).username).toBe('alice');
});

test.each([
  ['an uppercase letter', 'correct-horse-1', 'form.password.uppercase'],
  ['a digit', 'Correct-horse', 'form.password.digit'],
  ['a special character', 'CorrectHorse1', 'form.password.special'],
  ['a special character other than a space', 'Correct horse 1', 'form.password.special'],
])('register rejects a password without %s', (_rule, password, message) => {
  expect(fieldErrors(registerSchema(i18n.t).safeParse({...valid, password}))).toEqual({
    password: t(message),
  });
});

test.each(['Correct-horse-1', 'Žluťoučký kůň 1!', 'Password1€'])(
  'register accepts the password %s',
  (password) => {
    expect(registerSchema(i18n.t).safeParse({...valid, password}).success).toBe(true);
  }
);
