import {cn} from '@/lib/utils';
import type {TaskKeyProps} from './types';

export const TaskKey = ({value, className}: TaskKeyProps) => (
  <span className={cn('font-mono text-xs font-base text-tertiary', className)}>{value}</span>
);
