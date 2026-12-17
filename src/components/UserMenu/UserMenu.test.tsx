import {render, screen} from '@testing-library/react';
import '@/i18n/i18n';
import {UserMenu} from './UserMenu';

test.each([
  ['anette', 'AN'],
  ['žofie', 'ŽO'],
  ['😀dave', '😀D'],
])('the avatar of %s shows %s', (username, initials) => {
  render(<UserMenu username={username} onLogout={jest.fn()} />);

  expect(screen.getByText(initials)).toBeInTheDocument();
});
