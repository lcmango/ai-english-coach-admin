import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminAuthError } from '@/services/admin-auth';

// Mock all heavy dependencies before importing app
const mockReplace = vi.fn();
const mockHistory = {
  location: {
    pathname: '/welcome',
    search: '',
    hash: '',
  },
  replace: mockReplace,
};

const mockGetAdmin = vi.hoisted(() => vi.fn());

vi.mock('@umijs/max', () => ({
  history: mockHistory,
  Link: ({ children }: any) => children,
}));

vi.mock('@/services/admin-auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/admin-auth')>()),
  getAdmin: mockGetAdmin,
}));

vi.mock('@/components', () => ({
  AvatarDropdown: () => null,
  DocLink: () => null,
  ErrorBoundary: ({ children }: any) => children,
  Footer: () => null,
  LangDropdown: () => null,
  OfflineBanner: () => null,
}));

vi.mock('@ant-design/pro-components', () => ({
  SettingDrawer: () => null,
}));

vi.mock('@ant-design/icons', () => ({
  LinkOutlined: () => null,
}));

vi.mock('./requestErrorConfig', () => ({
  errorConfig: {},
}));

vi.mock('../config/defaultSettings', () => ({
  default: { navTheme: 'light' },
}));

describe('app getInitialState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHistory.location = {
      pathname: '/welcome',
      search: '',
      hash: '',
    };
  });

  const admin = { id: 'admin-id', username: 'operator', role: 'admin' };

  it('restores the administrator session outside the login page', async () => {
    const { getInitialState } = await import('./app');
    mockGetAdmin.mockResolvedValue(admin);

    const state = await getInitialState();

    expect(mockGetAdmin).toHaveBeenCalledOnce();
    expect(state.currentUser).toEqual(admin);
    expect(state.settings).toEqual({ navTheme: 'light' });
  });

  it('redirects an expired session and preserves the requested URL', async () => {
    const { getInitialState } = await import('./app');
    mockHistory.location = {
      pathname: '/admin/users',
      search: '?page=2',
      hash: '#section',
    };
    mockGetAdmin.mockRejectedValue(new AdminAuthError(401));

    const state = await getInitialState();

    expect(state.currentUser).toBeUndefined();
    expect(mockReplace).toHaveBeenCalledWith(
      `/user/login?redirect=${encodeURIComponent('/admin/users?page=2#section')}`,
    );
  });

  it('keeps a network failure distinct from an expired session', async () => {
    const { getInitialState } = await import('./app');
    mockGetAdmin.mockRejectedValue(new TypeError('Network error'));

    const state = await getInitialState();

    expect(state.authUnavailable).toBe(true);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('does not request a session on the login page', async () => {
    const { getInitialState } = await import('./app');
    mockHistory.location.pathname = '/user/login';

    const state = await getInitialState();

    expect(mockGetAdmin).not.toHaveBeenCalled();
    expect(state.currentUser).toBeUndefined();
  });
});
