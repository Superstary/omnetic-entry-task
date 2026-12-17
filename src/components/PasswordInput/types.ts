import type {ComponentProps} from 'react';
import type {Input} from '@/components/ui/Input';

export type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type'>;
