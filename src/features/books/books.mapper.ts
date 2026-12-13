import type { BookSummary } from '@/features/favourites/favourites.types';
import type {
  OpenLibrarySearchDoc,
  OpenLibrarySubjectWork,
} from './books.types';

/**
 * Normalizes an Open Library key such as "/works/OL45804W" into a clean ID "OL45804W".
 */
export function extractWorkId(key: string): string {
  const cleaned = key.trim();
  const segments = cleaned.split('/').filter(Boolean);
  return segments[segments.length - 1] ?? cleaned;
}

/**
 * Constructs a reliable Open Library Covers API URL.
 */
export function buildCoverUrl(
  coverId?: number | null,
  size: 'S' | 'M' | 'L' = 'M'
): string | null {
  if (!coverId || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

/**
 * Open Library work descriptions can be either a plain string or `{ value: string }`.
 */
export function normalizeDescription(
  raw?: string | { type?: string; value?: string } | null
): string | null {
  if (!raw) {
    return null;
  }
  const text = typeof raw === 'string' ? raw : raw.value ?? '';
  const trimmed = text.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function mapSubjectWorkToSummary(
  work: OpenLibrarySubjectWork,
  categoryLabel: string
): BookSummary {
  const authorNames =
    work.authors
      ?.map((a) => a.name?.trim())
      .filter((name): name is string => Boolean(name)) ?? [];

  return {
    id: extractWorkId(work.key),
    title: work.title?.trim() || 'Untitled Work',
    author: authorNames.length > 0 ? authorNames.slice(0, 2).join(', ') : 'Unknown Author',
    coverUrl: buildCoverUrl(work.cover_id, 'M'),
    firstPublishYear: work.first_publish_year ?? null,
    subject: categoryLabel,
  };
}

export function mapSearchDocToSummary(doc: OpenLibrarySearchDoc): BookSummary {
  return {
    id: extractWorkId(doc.key),
    title: doc.title?.trim() || 'Untitled Work',
    author:
      doc.author_name && doc.author_name.length > 0
        ? doc.author_name.slice(0, 2).join(', ')
        : 'Unknown Author',
    coverUrl: buildCoverUrl(doc.cover_i, 'M'),
    firstPublishYear: doc.first_publish_year ?? null,
    subject: doc.subject?.[0] ?? null,
  };
}
