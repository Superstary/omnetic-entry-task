import {useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {Navigate, Outlet, useLocation, useNavigate} from 'react-router';
import logo from '@/assets/logo-zentask.svg';
import {errorStatus} from '@/api/errors';
import {showErrorToast} from '@/api/errorToast';
import {useLogout, useMe} from '@/api/generated/auth/auth';
import {ErrorState} from '@/components/ErrorState/ErrorState';
import {LoadingState} from '@/components/LoadingState/LoadingState';
import {UserMenu} from '@/components/UserMenu/UserMenu';
import type {ReturnToState} from '@/lib/returnTo';
import {routes} from '@/routes';
import type {AppOutletContext} from './types';

export const AppLayout = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const me = useMe();

  const logout = useLogout({
    mutation: {
      onSuccess: () => {
        queryClient.clear();
        navigate(routes.login, {replace: true});
      },
      onError: showErrorToast,
    },
  });

  if (me.isError && errorStatus(me.error) === 401) {
    const state: ReturnToState = {from: location.pathname + location.search};
    return <Navigate to={routes.login} state={state} replace />;
  }

  const handleLogout = () => logout.mutate();
  const retry = () => me.refetch();

  const showError = me.isError && !me.data;
  const outletContext: AppOutletContext | undefined = me.data && {user: me.data};

  return (
    <div className="mx-auto max-w-3xl px-4 pb-12">
      <header className="flex items-center justify-between py-6">
        <img src={logo} alt="Zentask" className="h-7" />
        {me.data && <UserMenu username={me.data.username} onLogout={handleLogout} />}
      </header>
      <main>
        {me.isPending && <LoadingState />}
        {showError && <ErrorState message={t('error.load')} onRetry={retry} />}
        {outletContext && <Outlet context={outletContext} />}
      </main>
    </div>
  );
};
