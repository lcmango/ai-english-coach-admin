/** 单节课和课时包共用后端金额上限。按十进制拼接分，避免浮点乘法产生舍入误差。 */
export function parseFen(value = '') {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const [yuan, fraction = ''] = value.split('.');
  const fen = Number(yuan + fraction.padEnd(2, '0'));
  return fen >= 1 && fen <= 2_147_483_647 ? fen : undefined;
}

export function yuan(fen: number) {
  return (fen / 100).toFixed(2);
}

/** 关闭购课时只在主动清空价格后提交 null。undefined 表示输入不合法，禁止提交。 */
export function parseUnitAmount(price: string, enabled: boolean) {
  return !enabled && price === '' ? null : parseFen(price);
}
