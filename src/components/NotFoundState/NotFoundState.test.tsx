import {fireEvent, render, screen} from '@testing-library/react';
import {NotFoundState} from './NotFoundState';

const props = {
  title: 'Not found title',
  message: 'Not found message',
  actionLabel: 'Go somewhere',
};

test('shows what was not found and leads somewhere useful', () => {
  const onAction = jest.fn();
  render(<NotFoundState {...props} onAction={onAction} />);

  expect(screen.getByRole('heading', {name: props.title})).toBeInTheDocument();
  expect(screen.getByText(props.message)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name: props.actionLabel}));
  expect(onAction).toHaveBeenCalledTimes(1);
});
