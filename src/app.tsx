import { UserOutlined } from '@ant-design/icons';
import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RunTimeLayoutConfig } from '@umijs/max';
import { getIntl, history } from '@umijs/max';
import type React from 'react';

import {
  AvatarDropdown,
  ErrorBoundary,
  Footer,
  LangDropdown,
  OfflineBanner,
} from '@/components';
import { AdminAuthError, getAdmin } from '@/services/admin-auth';
import type { AdminUser } from '@/types/admin-auth';
import defaultSettings from '../config/defaultSettings';

const loginPath = '/user/login';
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * @see https://umijs.org/docs/api/runtime-config#getinitialstate
 * */
export async function getInitialState(): Promise<{
  settings: Partial<LayoutSettings> & { logo?: string };
  currentUser?: AdminUser;
  authUnavailable?: boolean;
}> {
  const state = { settings: defaultSettings };
  const { pathname, search, hash } = history.location;
  if (pathname === loginPath) return state;

  try {
    return { ...state, currentUser: await getAdmin() };
  } catch (error) {
    if (error instanceof AdminAuthError && [401, 403].includes(error.status)) {
      history.replace(
        `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
      );
      return state;
    }
    return { ...state, authUnavailable: true };
  }
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({
  initialState,
  setInitialState,
}) => {
  return {
    actionsRender: () => [<LangDropdown key="lang" />],
    avatarProps: {
      icon: <UserOutlined />,
      style: { backgroundColor: '#f6df92', color: '#2c2618' },
      title: initialState?.currentUser?.username,
      render: (_, avatarChildren) => (
        <AvatarDropdown>{avatarChildren}</AvatarDropdown>
      ),
    },
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      // 如果没有登录，重定向到 login
      if (
        !initialState?.currentUser &&
        !initialState?.authUnavailable &&
        location.pathname !== loginPath
      ) {
        history.replace(
          `${loginPath}?redirect=${encodeURIComponent(location.pathname + location.search + location.hash)}`,
        );
      }
    },
    ErrorBoundary,
    childrenRender: (children) => {
      if (initialState?.authUnavailable && !initialState.currentUser) {
        return (
          <div role="alert">
            {getIntl().formatMessage({ id: 'app.auth.unavailable' })}
          </div>
        );
      }
      if (!initialState?.currentUser) return null;
      return (
        <>
          {children}
          {isDevelopment && (
            <SettingDrawer
              disableUrlParams
              enableDarkTheme
              defaultSettings={defaultSettings}
              settings={initialState.settings}
              onSettingChange={(settings) => {
                // Preview changes in memory without changing the URL or the production defaults.
                setInitialState((state) =>
                  state
                    ? { ...state, settings: { ...state.settings, ...settings } }
                    : state,
                );
              }}
            />
          )}
        </>
      );
    },
    ...initialState?.settings,
  };
};

export function rootContainer(container: React.ReactNode) {
  return (
    <>
      <OfflineBanner />
      <ErrorBoundary>{container}</ErrorBoundary>
    </>
  );
}
