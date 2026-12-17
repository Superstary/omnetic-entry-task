import type {ReactNode} from 'react';

export type TasksCardProps = {
  username: string;
  onAdd: () => void;
  children: ReactNode;
};
