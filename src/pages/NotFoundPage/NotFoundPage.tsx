import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {NotFoundState} from '@/components/NotFoundState/NotFoundState';
import {Card} from '@/components/ui/Card';
import {routes} from '@/routes';

const NotFoundPage = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();

  const goHome = () => navigate(routes.tasks);

  return (
    <Card>
      <NotFoundState
        title={t('notFound.title')}
        message={t('notFound.text')}
        actionLabel={t('notFound.backToTasks')}
        onAction={goHome}
      />
    </Card>
  );
};

export default NotFoundPage;
