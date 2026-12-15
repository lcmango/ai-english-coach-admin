import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText } from '@ant-design/pro-components';
import { Helmet, SelectLang, useIntl } from '@umijs/max';
import { Alert } from 'antd';
import { useState } from 'react';
import { AdminAuthError, loginAdmin } from '@/services/admin-auth';
import type { AdminCredentials } from '@/types/admin-auth';

const getSafeRedirectUrl = (redirect: string | null): string => {
  if (!redirect?.startsWith('/')) return '/';

  if (redirect.startsWith('//')) return '/';

  try {
    const parsed = new URL(redirect, window.location.origin);
    if (parsed.origin !== window.location.origin) return '/';
    return parsed.href;
  } catch {
    return '/';
  }
};

export default function Login() {
  const [errorMessage, setErrorMessage] = useState('');
  const { formatMessage } = useIntl();
  const loginLabel = formatMessage({ id: 'menu.login' });
  const usernameLabel = formatMessage({
    id: 'pages.login.username.placeholder',
  });
  const passwordLabel = formatMessage({
    id: 'pages.login.password.placeholder',
  });

  return (
    <main className="grid min-h-dvh place-items-center bg-[#faf9f6] px-4 pt-20 pb-12 text-[#252523]">
      <Helmet>
        <title>{loginLabel} - Popcorn</title>
      </Helmet>
      <div className="fixed top-4 right-4 z-10" data-lang>
        <SelectLang />
      </div>
      <div className="w-full max-w-[432px] rounded-3xl bg-[#fffefa] px-6 py-9 shadow-[0_12px_36px_#24221e12] sm:px-12 sm:py-12">
        <LoginForm<AdminCredentials>
          title="Popcorn"
          logo={<img alt="" src="/popcorn-logo.png" />}
          containerStyle={{ padding: 0, height: 'auto' }}
          contentStyle={{ width: '100%', minWidth: 0, marginBlockStart: 32 }}
          submitter={{
            searchConfig: { submitText: loginLabel },
            submitButtonProps: { style: { width: '100%', fontWeight: 600 } },
          }}
          onFinish={async (credentials) => {
            setErrorMessage('');
            try {
              await loginAdmin(credentials);
              const redirect = new URLSearchParams(location.search).get(
                'redirect',
              );
              // Umi's setInitialState resolves before React commits the update.
              // Reload through /me so the route guard reads the new cookie-backed session.
              window.location.replace(getSafeRedirectUrl(redirect));
              return true;
            } catch (error) {
              const status = error instanceof AdminAuthError ? error.status : 0;
              setErrorMessage(
                formatMessage({
                  id: [401, 403, 422, 429].includes(status)
                    ? `app.auth.loginError.${status}`
                    : 'app.auth.loginError',
                }),
              );
              return false;
            }
          }}
        >
          {errorMessage && (
            <Alert
              className="mb-4"
              title={errorMessage}
              type="error"
              showIcon
            />
          )}
          <ProFormText
            name="identifier"
            placeholder={usernameLabel}
            fieldProps={{
              size: 'large',
              variant: 'filled',
              prefix: <UserOutlined />,
              autoComplete: 'username',
              'aria-label': usernameLabel,
            }}
            rules={[
              {
                required: true,
                whitespace: true,
                message: formatMessage({
                  id: 'pages.login.username.required',
                }),
              },
            ]}
          />
          <ProFormText.Password
            name="password"
            placeholder={passwordLabel}
            fieldProps={{
              size: 'large',
              variant: 'filled',
              prefix: <LockOutlined />,
              autoComplete: 'current-password',
              'aria-label': passwordLabel,
            }}
            rules={[
              {
                required: true,
                message: formatMessage({
                  id: 'pages.login.password.required',
                }),
              },
            ]}
          />
        </LoginForm>
      </div>
    </main>
  );
}
