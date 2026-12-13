import favouritesReducer, {
  clearBookNote,
  removeBookNotePhoto,
  removeBookNoteText,
  removeFavourite,
  saveBookNote,
  toggleFavourite,
  type FavouritesState,
} from '../favourites.slice';
import type { BookSummary } from '../favourites.types';

const sampleBook: BookSummary = {
  id: 'OL45804W',
  title: 'Fantastic Mr. Fox',
  author: 'Roald Dahl',
  coverUrl: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
  firstPublishYear: 1970,
  subject: 'Fiction',
};

const baseState: FavouritesState = {
  items: {},
  order: [],
  hydrated: true,
};

describe('favouritesSlice reducer', () => {
  it('adds and removes a book when toggleFavourite is dispatched', () => {
    const added = favouritesReducer(baseState, toggleFavourite(sampleBook));
    expect(added.order).toEqual(['OL45804W']);
    expect(added.items['OL45804W']?.title).toBe('Fantastic Mr. Fox');

    const removed = favouritesReducer(added, toggleFavourite(sampleBook));
    expect(removed.order).toEqual([]);
    expect(removed.items['OL45804W']).toBeUndefined();
  });

  it('attaches, edits, and removes a personal note and photo independently', () => {
    const favourited = favouritesReducer(baseState, toggleFavourite(sampleBook));

    const withNoteAndPhoto = favouritesReducer(
      favourited,
      saveBookNote({
        bookId: sampleBook.id,
        text: '  Clever story about courage!  ',
        photoUri: 'file:///documents/lumora-photos/OL45804W-1.jpg',
      })
    );
    expect(withNoteAndPhoto.items[sampleBook.id]?.note?.text).toBe(
      'Clever story about courage!'
    );
    expect(withNoteAndPhoto.items[sampleBook.id]?.note?.photoUri).toBe(
      'file:///documents/lumora-photos/OL45804W-1.jpg'
    );

    const photoOnly = favouritesReducer(
      withNoteAndPhoto,
      removeBookNoteText(sampleBook.id)
    );
    expect(photoOnly.items[sampleBook.id]?.note?.text).toBe('');
    expect(photoOnly.items[sampleBook.id]?.note?.photoUri).toBe(
      'file:///documents/lumora-photos/OL45804W-1.jpg'
    );

    const fullyCleared = favouritesReducer(
      photoOnly,
      removeBookNotePhoto(sampleBook.id)
    );
    expect(fullyCleared.items[sampleBook.id]?.note).toBeUndefined();
  });

  it('clears note cleanly and removes favourite by id', () => {
    const favourited = favouritesReducer(baseState, toggleFavourite(sampleBook));
    const withNote = favouritesReducer(
      favourited,
      saveBookNote({
        bookId: sampleBook.id,
        text: 'Great bedtime read',
        photoUri: null,
      })
    );
    const cleared = favouritesReducer(withNote, clearBookNote(sampleBook.id));
    expect(cleared.items[sampleBook.id]?.note).toBeUndefined();

    const empty = favouritesReducer(cleared, removeFavourite(sampleBook.id));
    expect(empty.order).toHaveLength(0);
  });
});
