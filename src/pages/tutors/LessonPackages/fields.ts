export function validSubject(value = '') {
  const length = [...value.trim()].length;
  return length >= 1 && length <= 64 && !/[/=&\p{Cc}]/u.test(value);
}

// Assemble integer fen from decimal digits to avoid floating-point multiplication.
export function parseFen(value = '') {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const [yuan, fraction = ''] = value.split('.');
  const fen = Number(yuan + fraction.padEnd(2, '0'));
  return fen >= 1 && fen <= 2_147_483_647 ? fen : undefined;
}

export function yuan(fen: number) {
  return (fen / 100).toFixed(2);
}
