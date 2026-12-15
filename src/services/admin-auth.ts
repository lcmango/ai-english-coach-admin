export type AdminUser = {
  id: string;
  username: string;
  role: string;
};

export type AdminCredentials = {
  identifier: string;
  password: string;
};

export class AdminAuthError extends Error {
  constructor(readonly status: number) {
    super(`Admin auth request failed (${status})`);
  }
}

async function authRequest(path: string, options?: RequestInit) {
  const response = await fetch(`/api/v1/admin/auth/${path}`, options);
  if (!response.ok) throw new AdminAuthError(response.status);
  return response;
}

async function readAdmin(response: Response): Promise<AdminUser> {
  const user = (await response.json()) as AdminUser;
  if (user?.role !== 'admin') throw new AdminAuthError(403);
  return user;
}

export async function loginAdmin(credentials: AdminCredentials) {
  return readAdmin(
    await authRequest('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    }),
  );
}

export async function getAdmin() {
  return readAdmin(await authRequest('me', { cache: 'no-store' }));
}

export async function logoutAdmin() {
  await authRequest('logout', { method: 'POST' });
}
