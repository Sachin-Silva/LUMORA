import {
  buildCoverUrl,
  extractWorkId,
  mapSearchDocToSummary,
  mapSubjectWorkToSummary,
  normalizeDescription,
} from '../books.mapper';

describe('books.mapper utilities', () => {
  it('extracts clean Open Library work IDs from full keys', () => {
    expect(extractWorkId('/works/OL45804W')).toBe('OL45804W');
    expect(extractWorkId('OL45804W')).toBe('OL45804W');
    expect(extractWorkId(' /works/OL27448W/ ')).toBe('OL27448W');
  });

  it('builds valid cover URLs and rejects invalid cover IDs', () => {
    expect(buildCoverUrl(8739161, 'L')).toBe(
      'https://covers.openlibrary.org/b/id/8739161-L.jpg'
    );
    expect(buildCoverUrl(-1)).toBeNull();
    expect(buildCoverUrl(undefined)).toBeNull();
  });

  it('normalizes both string and object Open Library descriptions', () => {
    expect(normalizeDescription('  A classic novel.  ')).toBe('A classic novel.');
    expect(
      normalizeDescription({ type: '/type/text', value: 'Rich world-building.' })
    ).toBe('Rich world-building.');
    expect(normalizeDescription('   ')).toBeNull();
    expect(normalizeDescription(null)).toBeNull();
  });

  it('maps subject works and search documents with safe fallbacks', () => {
    const fromSubject = mapSubjectWorkToSummary(
      {
        key: '/works/OL82563W',
        title: 'Dune',
        cover_id: 10521270,
        first_publish_year: 1965,
        authors: [{ name: 'Frank Herbert' }],
      },
      'Sci-Fi'
    );
    expect(fromSubject).toEqual({
      id: 'OL82563W',
      title: 'Dune',
      author: 'Frank Herbert',
      coverUrl: 'https://covers.openlibrary.org/b/id/10521270-M.jpg',
      firstPublishYear: 1965,
      subject: 'Sci-Fi',
    });

    const fromSearch = mapSearchDocToSummary({
      key: '/works/OL1W',
    });
    expect(fromSearch.title).toBe('Untitled Work');
    expect(fromSearch.author).toBe('Unknown Author');
    expect(fromSearch.coverUrl).toBeNull();
  });
});
