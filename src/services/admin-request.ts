export class AdminRequestError extends Error {
  constructor(readonly status: number) {
    super(`Admin request failed (${status})`);
  }
}

/** Protected requests share the admin cookie and must not cache account data. */
export async function requestAdmin<T>(
  path: string,
  options: RequestInit,
): Promise<T> {
  const response = await fetch(`/api/v1/admin${path}`, {
    ...options,
    cache: 'no-store',
  });

  if (response.status === 401 && !options.signal?.aborted) {
    // Reload to discard the expired Umi session and preserve the page for re-login.
    const { pathname, search, hash } = window.location;
    const redirect = encodeURIComponent(pathname + search + hash);
    window.location.replace(`/user/login?redirect=${redirect}`);
  }

  if (!response.ok) throw new AdminRequestError(response.status);
  return response.json();
}
