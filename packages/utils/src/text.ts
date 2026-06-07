export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '...';
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count <= 1 ? singular : plural || `${singular}s`;
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  return `${name[0]}***${name[name.length - 1]}@${domain}`;
}

export function maskPhone(phone: string): string {
  return phone.replace(/(\d{2})\d{4}(\d{2})/, '$1****$2');
}
