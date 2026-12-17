import {useTranslation} from 'react-i18next';
import {ErrorBoundary} from '@/components/ErrorBoundary/ErrorBoundary';
import {ErrorFallback} from '@/components/ErrorFallback/ErrorFallback';
import {Toaster} from '@/components/ui/Sonner';
import {AppRoutes} from './AppRoutes';

const App = () => {
  const {t} = useTranslation();

  return (
    <>
      <title>{t('app.title')}</title>
      <meta name="description" content={t('app.description')} />
      <ErrorBoundary fallback={<ErrorFallback />}>
        <AppRoutes />
      </ErrorBoundary>
      <Toaster />
    </>
  );
};

export default App;
