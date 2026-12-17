import {useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {getMeQueryKey, useRegister} from '@/api/generated/auth/auth';
import {AuthSwitchLink} from '@/components/AuthSwitchLink/AuthSwitchLink';
import {CredentialsForm} from '@/components/CredentialsForm/CredentialsForm';
import {Card} from '@/components/ui/Card';
import {routes} from '@/routes';
import {registerSchema, type Credentials} from '@/schemas/auth';

const RegisterPage = () => {
  const {t} = useTranslation();
  const queryClient = useQueryClient();
  const register = useRegister();
  const schema = registerSchema(t);

  const handleSubmit = async (credentials: Credentials) => {
    const user = await register.mutateAsync({data: credentials});
    queryClient.setQueryData(getMeQueryKey(), user);
  };

  return (
    <Card>
      <h1 className="text-h3 font-h1">{t('auth.register.title')}</h1>
      <p className="mt-2 mb-6 text-small text-secondary">{t('auth.register.intro')}</p>
      <CredentialsForm
        submitLabel={t('auth.register.submit')}
        passwordAutoComplete="new-password"
        schema={schema}
        onSubmit={handleSubmit}
      />
      <AuthSwitchLink
        text={t('auth.register.hasAccount')}
        linkLabel={t('auth.register.loginLink')}
        to={routes.login}
      />
    </Card>
  );
};

export default RegisterPage;
