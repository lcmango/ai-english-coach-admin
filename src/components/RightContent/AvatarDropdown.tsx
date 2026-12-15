import { LogoutOutlined } from '@ant-design/icons';
import { useIntl, useModel } from '@umijs/max';
import { App } from 'antd';
import type { ReactNode } from 'react';
import { AdminAuthError, logoutAdmin } from '@/services/admin-auth';
import HeaderDropdown from '../HeaderDropdown';

export function AvatarDropdown({ children }: { children?: ReactNode }) {
  const { initialState } = useModel('@@initialState');
  const { formatMessage } = useIntl();
  const { message } = App.useApp();

  if (!initialState?.currentUser) return null;

  return (
    <HeaderDropdown
      placement="bottomRight"
      menu={{
        items: [
          {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: formatMessage({ id: 'menu.logout' }),
          },
        ],
        onClick: async () => {
          try {
            await logoutAdmin();
          } catch (error) {
            if (!(error instanceof AdminAuthError && error.status === 401)) {
              message.error(formatMessage({ id: 'app.auth.logoutError' }));
              return;
            }
          }
          window.location.replace('/user/login');
        },
      }}
      arrow
    >
      {children}
    </HeaderDropdown>
  );
}
