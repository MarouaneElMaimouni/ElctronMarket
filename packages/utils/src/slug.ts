import slugify from 'slugify';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 8);

export function generateSlug(title: string): string {
  return slugify(title, {
    lower: true,
    strict: true,
    locale: 'fr',
  });
}

export function generateUniqueSlug(title: string): string {
  const base = generateSlug(title);
  return `${base}-${nanoid()}`;
}
