import {Button} from '@/components/ui/Button';
import type {NotFoundStateProps} from './types';

export const NotFoundState = ({title, message, actionLabel, onAction}: NotFoundStateProps) => (
  <div className="flex flex-col items-center gap-2 py-6 text-center">
    <h1 className="text-h3 font-h1">{title}</h1>
    <p className="text-small text-secondary wrap-anywhere">{message}</p>
    <Button variant="ghost" className="mt-4" onClick={onAction}>
      {actionLabel}
    </Button>
  </div>
);
