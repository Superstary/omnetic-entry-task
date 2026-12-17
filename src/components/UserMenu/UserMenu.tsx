import {useTranslation} from 'react-i18next';
import {Avatar, AvatarFallback} from '@/components/ui/Avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import type {UserMenuProps} from './types';

export const UserMenu = ({username, onLogout}: UserMenuProps) => {
  const {t} = useTranslation();
  // By code points, so an emoji at the start is not cut in half.
  const initials = Array.from(username).slice(0, 2).join('').toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2 rounded-full pr-2 text-small font-alt outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
        <Avatar>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        {username}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={onLogout}>{t('auth.logout')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
