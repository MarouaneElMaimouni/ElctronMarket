export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^[\+\d\s\-\(\)]{8,20}$/.test(phone);
}

export function isValidPostalCode(code: string): boolean {
  return /^\d{5}$/.test(code);
}

export function isValidSiret(siret: string): boolean {
  return /^\d{14}$/.test(siret);
}

export function isValidGtin(gtin: string): boolean {
  return /^\d{8,14}$/.test(gtin);
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
