import {Navigate, Outlet} from 'react-router';
import logo from '@/assets/logo-zentask.svg';
import {useMe} from '@/api/generated/auth/auth';
import {routes} from '@/routes';

export const AuthLayout = () => {
  const me = useMe();

  if (me.isSuccess) {
    return <Navigate to={routes.tasks} replace />;
  }

  return (
    <main className="mx-auto max-w-md px-4 pt-6 pb-12">
      <div className="mb-6 flex justify-center">
        <img src={logo} alt="Zentask" className="h-8" />
      </div>
      <Outlet />
    </main>
  );
};
