export interface Bookmark {
  url: string;
  slug: string;
}

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function parseStoredBookmarks(value: string | null): Bookmark[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry): Bookmark[] => {
      if (typeof entry !== 'object' || entry === null) return [];

      const candidate = entry as Record<string, unknown>;
      const url = typeof candidate.url === 'string' ? normalizeUrl(candidate.url) : null;
      const slug = candidate.slug;
      if (!url || typeof slug !== 'string' || !/^mona-[0-9a-zA-Z]+$/.test(slug)) {
        return [];
      }

      return [{ url, slug }];
    });
  } catch {
    return [];
  }
}

function encodeBase62(value: number): string {
  let remainder = value;
  let encoded = '';
  while (remainder > 0) {
    encoded = BASE62[remainder % BASE62.length] + encoded;
    remainder = Math.floor(remainder / BASE62.length);
  }
  return encoded || '0';
}

export function generateSlug(bookmarks: readonly Bookmark[]): string {
  const usedSlugs = new Set(bookmarks.map(({ slug }) => slug));
  let counter = bookmarks.length + 1;
  let slug = `mona-${encodeBase62(counter)}`;

  while (usedSlugs.has(slug)) {
    counter += 1;
    slug = `mona-${encodeBase62(counter)}`;
  }

  return slug;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
