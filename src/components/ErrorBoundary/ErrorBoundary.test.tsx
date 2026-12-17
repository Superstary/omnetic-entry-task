import {render, screen} from '@testing-library/react';
import {ErrorFallback} from '@/components/ErrorFallback/ErrorFallback';
import {t} from '@/test/i18n';
import {ErrorBoundary} from './ErrorBoundary';

const CHILD_TEXT = 'Working page';

const Broken = () => {
  throw new Error('Render failed');
};

beforeEach(() => {
  // React logs every caught render error; keep the test output clean.
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

test('renders the children while they work', () => {
  render(
    <ErrorBoundary fallback={<ErrorFallback />}>
      <p>{CHILD_TEXT}</p>
    </ErrorBoundary>
  );

  expect(screen.getByText(CHILD_TEXT)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('shows the fallback with a retry instead of a blank page when rendering throws', () => {
  render(
    <ErrorBoundary fallback={<ErrorFallback />}>
      <Broken />
    </ErrorBoundary>
  );

  expect(screen.getByRole('alert')).toHaveTextContent(t('error.unexpected'));
  expect(screen.getByRole('button', {name: t('common.retry')})).toBeInTheDocument();
});
