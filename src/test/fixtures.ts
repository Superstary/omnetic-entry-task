import type {Task, UserResponse} from '@/api/generated/model';

export const alice: UserResponse = {username: 'alice'};

export const lunch: Task = {
  key: 'ZEN00001',
  title: 'Lunch with Eddie',
  description: 'At noon\nin the park',
  completed: false,
};

export const meeting: Task = {
  key: 'ZEN00002',
  title: 'Team meeting',
  description: '',
  completed: true,
};

export const unauthenticated = {status: 401, code: 'UNAUTHENTICATED'} as const;
