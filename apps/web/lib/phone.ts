export function normalizeMobile(input: string): string | null {
  let mobile = String(input || '').replace(/[^\d]/g, '');
  if (!mobile.startsWith('91')) mobile = '91' + mobile.replace(/^0+/, '');
  if (!/^91[6-9]\d{9}$/.test(mobile)) return null;
  return mobile;
}
