import Decimal from 'decimal.js';

export function isValidDecimal(str: string): boolean {
  try {
    const decimal = new Decimal(str);
    return decimal.isFinite();
  } catch (error) {
    return false;
  }
}
