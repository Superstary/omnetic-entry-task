import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import IconHide from '@/assets/icons/icon-hide.svg?react';
import IconShow from '@/assets/icons/icon-show.svg?react';
import {Button} from '@/components/ui/Button';
import {Input} from '@/components/ui/Input';
import {cn} from '@/lib/utils';
import type {PasswordInputProps} from './types';

export const PasswordInput = ({className, ...props}: PasswordInputProps) => {
  const {t} = useTranslation();
  const [visible, setVisible] = useState(false);

  const toggleVisible = () => setVisible((value) => !value);
  const toggleLabel = t(visible ? 'auth.hidePassword' : 'auth.showPassword');
  const Icon = visible ? IconHide : IconShow;

  return (
    <div className="relative">
      <Input type={visible ? 'text' : 'password'} className={cn('pr-12', className)} {...props} />
      <Button
        type="button"
        variant="plain"
        size="icon"
        className="absolute top-1/2 right-2 -translate-y-1/2 text-primary"
        aria-label={toggleLabel}
        aria-pressed={visible}
        onClick={toggleVisible}
      >
        <Icon className="size-4" />
      </Button>
    </div>
  );
};
