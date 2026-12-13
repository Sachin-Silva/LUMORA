import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { BookSummary } from '@/features/favourites/favourites.types';
import {
  buildCoverUrl,
  extractWorkId,
  mapSearchDocToSummary,
  mapSubjectWorkToSummary,
  normalizeDescription,
} from './books.mapper';
import type {
  BookDetail,
  OpenLibraryRatingsResponse,
  OpenLibrarySearchResponse,
  OpenLibrarySubjectResponse,
  OpenLibraryWorkDetailRaw,
} from './books.types';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: OPEN_LIBRARY_BASE_URL,
  }),
  tagTypes: ['BookList', 'BookDetail'],
  endpoints: (builder) => ({
    getBooksBySubject: builder.query<
      BookSummary[],
      { subjectKey: string; label: string; offset?: number }
    >({
      query: ({ subjectKey, offset = 0 }) =>
        `/subjects/${encodeURIComponent(subjectKey)}.json?limit=24&offset=${offset}`,
      transformResponse: (
        response: OpenLibrarySubjectResponse,
        _meta,
        arg
      ): BookSummary[] => {
        const seen = new Set<string>();
        const results: BookSummary[] = [];
        for (const work of response.works ?? []) {
          const mapped = mapSubjectWorkToSummary(work, arg.label);
          if (mapped.id && !seen.has(mapped.id)) {
            seen.add(mapped.id);
            results.push(mapped);
          }
        }
        return results;
      },
      providesTags: (_result, _error, arg) => [
        { type: 'BookList', id: `${arg.subjectKey}:${arg.offset ?? 0}` },
      ],
    }),

    searchBooks: builder.query<BookSummary[], string>({
      query: (q) =>
        `/search.json?q=${encodeURIComponent(q.trim())}&limit=24&fields=key,title,author_name,first_publish_year,cover_i,subject`,
      transformResponse: (response: OpenLibrarySearchResponse): BookSummary[] => {
        const seen = new Set<string>();
        const results: BookSummary[] = [];
        for (const doc of response.docs ?? []) {
          if (!doc.key) {
            continue;
          }
          const mapped = mapSearchDocToSummary(doc);
          if (mapped.id && !seen.has(mapped.id)) {
            seen.add(mapped.id);
            results.push(mapped);
          }
        }
        return results;
      },
      providesTags: (_result, _error, q) => [{ type: 'BookList', id: `search:${q}` }],
    }),

    getBookDetails: builder.query<BookDetail, string>({
      async queryFn(workId, _api, _extraOptions, baseQuery) {
        const cleanId = extractWorkId(workId);
        const workResult = await baseQuery(`/works/${encodeURIComponent(cleanId)}.json`);
        if (workResult.error) {
          return { error: workResult.error };
        }

        const raw = workResult.data as OpenLibraryWorkDetailRaw;

        const authorKeys = (raw.authors ?? [])
          .map((entry) => entry.author?.key)
          .filter((key): key is string => Boolean(key))
          .slice(0, 2);

        const [authorNames, ratingsData] = await Promise.all([
          Promise.all(
            authorKeys.map(async (authorKey) => {
              const res = await baseQuery(`${authorKey}.json`);
              if (res.data && typeof res.data === 'object' && 'name' in res.data) {
                return String((res.data as { name?: string }).name ?? '').trim();
              }
              return '';
            })
          ),
          (async () => {
            const res = await baseQuery(
              `/works/${encodeURIComponent(cleanId)}/ratings.json`
            );
            return res.data ? (res.data as OpenLibraryRatingsResponse) : null;
          })(),
        ]);

        const resolvedAuthors = authorNames.filter(Boolean);
        const validCoverId = raw.covers?.find((id) => id > 0) ?? null;
        const parsedYearMatch = raw.first_publish_date?.match(/\d{4}/);
        const firstPublishYear = parsedYearMatch ? Number(parsedYearMatch[0]) : null;
        const subjects = (raw.subjects ?? []).slice(0, 8);

        const detail: BookDetail = {
          id: cleanId,
          title: raw.title?.trim() || 'Untitled Work',
          author:
            resolvedAuthors.length > 0 ? resolvedAuthors.join(', ') : 'Unknown Author',
          coverUrl: buildCoverUrl(validCoverId, 'L'),
          firstPublishYear,
          firstPublishDate: raw.first_publish_date ?? null,
          subject: subjects[0] ?? null,
          subjects,
          description: normalizeDescription(raw.description),
          ratingAverage:
            typeof ratingsData?.summary?.average === 'number'
              ? Math.round(ratingsData.summary.average * 10) / 10
              : null,
          ratingCount: ratingsData?.summary?.count ?? 0,
          openLibraryUrl: `${OPEN_LIBRARY_BASE_URL}/works/${cleanId}`,
        };

        return { data: detail };
      },
      providesTags: (_result, _error, id) => [{ type: 'BookDetail', id }],
    }),
  }),
});

export const {
  useGetBooksBySubjectQuery,
  useSearchBooksQuery,
  useGetBookDetailsQuery,
} = booksApi;
