import type { BookSummary } from '@/features/favourites/favourites.types';

export interface BookCategory {
  id: string;
  label: string;
  subjectKey: string;
}

export const BOOK_CATEGORIES: BookCategory[] = [
  { id: 'fiction', label: 'Fiction', subjectKey: 'fiction' },
  { id: 'science_fiction', label: 'Sci-Fi', subjectKey: 'science_fiction' },
  { id: 'mystery', label: 'Mystery', subjectKey: 'mystery_and_detective_stories' },
  { id: 'fantasy', label: 'Fantasy', subjectKey: 'fantasy' },
  { id: 'history', label: 'History', subjectKey: 'history' },
  { id: 'philosophy', label: 'Philosophy', subjectKey: 'philosophy' },
];

export interface OpenLibrarySubjectWork {
  key: string;
  title: string;
  cover_id?: number | null;
  first_publish_year?: number | null;
  authors?: { key?: string; name?: string }[];
  subject?: string[];
}

export interface OpenLibrarySubjectResponse {
  name: string;
  work_count: number;
  works: OpenLibrarySubjectWork[];
}

export interface OpenLibrarySearchDoc {
  key: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  docs: OpenLibrarySearchDoc[];
}

export interface OpenLibraryWorkDetailRaw {
  key: string;
  title: string;
  description?: string | { type?: string; value?: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: { author?: { key?: string } }[];
}

export interface OpenLibraryRatingsResponse {
  summary?: {
    average?: number | null;
    count?: number;
  };
}

export interface BookDetail extends BookSummary {
  description: string | null;
  subjects: string[];
  firstPublishDate: string | null;
  ratingAverage: number | null;
  ratingCount: number;
  openLibraryUrl: string;
}
