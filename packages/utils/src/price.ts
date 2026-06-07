export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function calculateTax(amount: number, rate: number = 20): number {
  return (amount * rate) / 100;
}

export function calculateDiscount(amount: number, percent: number): number {
  return (amount * percent) / 100;
}

export function calculateCommission(amount: number, percent: number): number {
  return (amount * percent) / 100;
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
