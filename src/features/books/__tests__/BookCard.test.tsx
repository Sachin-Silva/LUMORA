import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import type { BookSummary } from '@/features/favourites/favourites.types';
import themeReducer from '@/theme/theme.slice';
import { BookCard } from '../components/BookCard';

async function renderWithStore(ui: React.ReactElement) {
  const testStore = configureStore({
    reducer: { theme: themeReducer },
  });
  return render(<Provider store={testStore}>{ui}</Provider>);
}

const mockBook: BookSummary = {
  id: 'OL82563W',
  title: 'Dune',
  author: 'Frank Herbert',
  coverUrl: 'https://covers.openlibrary.org/b/id/10521270-M.jpg',
  firstPublishYear: 1965,
  subject: 'Sci-Fi',
};

describe('BookCard component', () => {
  it('renders book title, author, metadata, and personal note preview', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();

    await renderWithStore(
      <BookCard
        book={mockBook}
        isFavourite
        note={{
          text: 'Must re-read before watching Part 2',
          photoUri: null,
          updatedAt: '2026-12-13T10:00:00.000Z',
        }}
        onPress={onPress}
        onToggleFavourite={onToggleFavourite}
      />
    );

    expect(screen.getByText('Dune')).toBeTruthy();
    expect(screen.getByText('Frank Herbert')).toBeTruthy();
    expect(screen.getByText('1965')).toBeTruthy();
    expect(screen.getByText('Must re-read before watching Part 2')).toBeTruthy();
  });

  it('fires onPress and onToggleFavourite callbacks when tapped', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();

    await renderWithStore(
      <BookCard
        book={mockBook}
        isFavourite={false}
        onPress={onPress}
        onToggleFavourite={onToggleFavourite}
      />
    );

    await fireEvent.press(screen.getByTestId('book-card-OL82563W'));
    expect(onPress).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId('fav-toggle-OL82563W'));
    expect(onToggleFavourite).toHaveBeenCalledTimes(1);
  });
});
