export function formatCurrency(value: number, symbol = '$', showSign = false): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-${symbol}${formatted}`;
  if (value > 0 && showSign) return `+${symbol}${formatted}`;
  return `${symbol}${formatted}`;
}

export function formatSignedIntCurrency(value: number, symbol = '$'): string {
  const abs = Math.abs(Math.round(value));
  const formatted = abs.toLocaleString('en-US');
  if (value < 0) return `-${symbol}${formatted}`;
  if (value > 0) return `+${symbol}${formatted}`;
  return `${symbol}0`;
}

export function formatR(r: number): string {
  if (r > 0) return `+${r.toFixed(1)}R`;
  if (r < 0) return `${r.toFixed(1)}R`;
  return '0.0R';
}

export function formatPips(pips: number): string {
  if (pips > 0) return `+${pips.toFixed(1)} pips`;
  return `${pips.toFixed(1)} pips`;
}

export function formatPrice(price: number, pair: string): string {
  if (pair.includes('JPY')) return price.toFixed(2);
  if (pair.includes('XAU')) return price.toFixed(2);
  return price.toFixed(5);
}
