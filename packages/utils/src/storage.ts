export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // localStorage may be full or unavailable
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },

  clear(): void {
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
  },
};

export function getImageUrl(path: string | null | undefined): string {
  if (!path) return '/placeholder.png';
  if (path.startsWith('http')) return path;
  const cdnUrl = process.env.AWS_CLOUDFRONT_URL || '';
  return `${cdnUrl}/${path}`;
}

export function getAvatarUrl(path: string | null | undefined): string {
  if (!path) return '/default-avatar.png';
  if (path.startsWith('http')) return path;
  const cdnUrl = process.env.AWS_CLOUDFRONT_URL || '';
  return `${cdnUrl}/avatars/${path}`;
}

export function getThumbnailUrl(imageUrl: string): string {
  const ext = imageUrl.substring(imageUrl.lastIndexOf('.'));
  return imageUrl.replace(ext, '_thumb.webp');
}

export function generateFileKey(folder: string, mimetype: string): string {
  const ext = mimetype.split('/')[1] || 'bin';
  const date = new Date().toISOString().split('T')[0];
  const id = Math.random().toString(36).substring(2, 10);
  return `${folder}/${date}/${id}.${ext}`;
}
