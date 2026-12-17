import {BrowserRouter, Navigate, Route, Routes} from 'react-router';
import {AppLayout} from '@/layouts/AppLayout/AppLayout';
import {AuthLayout} from '@/layouts/AuthLayout/AuthLayout';
import EditTaskPage from '@/pages/EditTaskPage/EditTaskPage';
import LoginPage from '@/pages/LoginPage/LoginPage';
import NewTaskPage from '@/pages/NewTaskPage/NewTaskPage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';
import RegisterPage from '@/pages/RegisterPage/RegisterPage';
import TaskDetailPage from '@/pages/TaskDetailPage/TaskDetailPage';
import TasksPage from '@/pages/TasksPage/TasksPage';
import {routes} from '@/routes';

export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path={routes.root} element={<Navigate to={routes.tasks} replace />} />

      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<LoginPage />} />
        <Route path={routes.register} element={<RegisterPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path={routes.tasks} element={<TasksPage />} />
        <Route path={routes.newTask} element={<NewTaskPage />} />
        <Route path={routes.taskDetail} element={<TaskDetailPage />} />
        <Route path={routes.editTask} element={<EditTaskPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
