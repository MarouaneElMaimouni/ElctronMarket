import { customAlphabet } from 'nanoid';

const digits = customAlphabet('0123456789', 8);

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  return `EC-${year}-${digits()}`;
}
