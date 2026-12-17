import {returnTo} from './returnTo';

test('returns the page the user came from', () => {
  expect(returnTo({from: '/tasks/ZEN00002/edit'})).toBe('/tasks/ZEN00002/edit');
  expect(returnTo({from: '/?filter=done'})).toBe('/?filter=done');
  expect(returnTo({from: '/tasks/ZEN00001?x=1'})).toBe('/tasks/ZEN00001?x=1');
});

test('falls back to home without a valid app path', () => {
  expect(returnTo(null)).toBe('/');
  expect(returnTo(undefined)).toBe('/');
  expect(returnTo({})).toBe('/');
  expect(returnTo({from: 42})).toBe('/');
  expect(returnTo({from: 'https://evil.com'})).toBe('/');
  expect(returnTo({from: '//evil.com'})).toBe('/');
});

test('rejects a backslash, which browsers read as a slash ("/\\evil.com" is "//evil.com")', () => {
  expect(returnTo({from: '/\\evil.com'})).toBe('/');
  expect(returnTo({from: '/\\\\evil.com'})).toBe('/');
  expect(returnTo({from: '\\\\evil.com'})).toBe('/');
});
