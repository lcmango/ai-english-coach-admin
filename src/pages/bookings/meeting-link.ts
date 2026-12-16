/** Only absolute HTTP(S) meeting links should become clickable. */
export function meetingLink(value: string | null): string | undefined {
  if (!value) return undefined;

  try {
    const link = new URL(value);
    if (link.protocol === 'https:' || link.protocol === 'http:') {
      return link.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}
