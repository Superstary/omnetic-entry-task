import {useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {getMeQueryKey, useLogin} from '@/api/generated/auth/auth';
import {AuthSwitchLink} from '@/components/AuthSwitchLink/AuthSwitchLink';
import {CredentialsForm} from '@/components/CredentialsForm/CredentialsForm';
import {Card} from '@/components/ui/Card';
import {routes} from '@/routes';
import {loginSchema, type Credentials} from '@/schemas/auth';

const LoginPage = () => {
  const {t} = useTranslation();
  const queryClient = useQueryClient();
  const login = useLogin();
  const schema = loginSchema(t);

  const handleSubmit = async (credentials: Credentials) => {
    const user = await login.mutateAsync({data: credentials});
    queryClient.setQueryData(getMeQueryKey(), user);
  };

  return (
    <Card>
      <h1 className="text-h3 font-h1">{t('auth.login.title')}</h1>
      <p className="mt-2 mb-6 text-small text-secondary">{t('auth.login.intro')}</p>

      <CredentialsForm
        submitLabel={t('auth.login.submit')}
        passwordAutoComplete="current-password"
        schema={schema}
        onSubmit={handleSubmit}
      />

      <AuthSwitchLink
        text={t('auth.login.noAccount')}
        linkLabel={t('auth.login.registerLink')}
        to={routes.register}
      />
    </Card>
  );
};

export default LoginPage;
