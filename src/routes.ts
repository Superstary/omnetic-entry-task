import {generatePath} from 'react-router';

export const routes = {
  root: '/',
  tasks: '/tasks',
  login: '/login',
  register: '/register',
  newTask: '/tasks/new',
  taskDetail: '/tasks/:key',
  editTask: '/tasks/:key/edit',
} as const;

export const taskDetailPath = (key: string): string => generatePath(routes.taskDetail, {key});
export const editTaskPath = (key: string): string => generatePath(routes.editTask, {key});
