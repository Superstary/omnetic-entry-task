import {useTranslation} from 'react-i18next';
import IconAdd from '@/assets/icons/icon-add.svg?react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import type {TasksCardProps} from './types';

export const TasksCard = ({username, onAdd, children}: TasksCardProps) => {
  const {t} = useTranslation();
  const greeting = t('tasks.greeting', {name: username});
  const today = new Intl.DateTimeFormat(t('app.locale'), {dateStyle: 'long'}).format(new Date());

  return (
    <Card>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-h3 font-h1 wrap-anywhere">{greeting}</h1>
          <p className="text-small text-tertiary">{today}</p>
        </div>
        <Button onClick={onAdd}>
          {t('tasks.add')}
          <IconAdd className="size-4" />
        </Button>
      </div>

      {children}
    </Card>
  );
};
