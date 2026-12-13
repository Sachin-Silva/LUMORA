import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import favouritesReducer, {
  toggleFavourite,
} from '@/features/favourites/favourites.slice';
import themeReducer from '@/theme/theme.slice';
import { PersonalNoteSection } from '../components/PersonalNoteSection';
import * as mediaService from '../media.service';

jest.mock('../media.service', () => ({
  pickPhotoWithPermission: jest.fn(),
  deletePersistedPhoto: jest.fn(),
  openSystemSettings: jest.fn(),
}));

function createTestStore(withFavourite: boolean) {
  const testStore = configureStore({
    reducer: {
      favourites: favouritesReducer,
      theme: themeReducer,
    },
  });

  if (withFavourite) {
    testStore.dispatch(
      toggleFavourite({
        id: 'OL82563W',
        title: 'Dune',
        author: 'Frank Herbert',
        coverUrl: null,
        firstPublishYear: 1965,
        subject: 'Sci-Fi',
      })
    );
  }

  return testStore;
}

describe('PersonalNoteSection component (Twist feature)', () => {
  it('shows a locked prompt when the book is not favourited', async () => {
    const testStore = createTestStore(false);
    await render(
      <Provider store={testStore}>
        <PersonalNoteSection bookId="OL82563W" favourite={undefined} />
      </Provider>
    );

    expect(screen.getByTestId('notes-locked-card')).toBeTruthy();
  });

  it('saves a validated personal note into Redux state', async () => {
    const testStore = createTestStore(true);
    const favourite = testStore.getState().favourites.items['OL82563W'];

    await render(
      <Provider store={testStore}>
        <PersonalNoteSection bookId="OL82563W" favourite={favourite} />
      </Provider>
    );

    await fireEvent.press(screen.getByTestId('add-note-button'));
    await fireEvent.changeText(
      screen.getByTestId('note-text-input'),
      'Fear is the mind-killer.'
    );
    await fireEvent.press(screen.getByTestId('save-note-button'));

    expect(testStore.getState().favourites.items['OL82563W']?.note?.text).toBe(
      'Fear is the mind-killer.'
    );
  });

  it('renders a clear permission denied notice with Open Settings when camera is denied', async () => {
    const mockedPick = mediaService.pickPhotoWithPermission as jest.Mock;
    mockedPick.mockResolvedValueOnce({
      status: 'permission_denied',
      source: 'camera',
      canAskAgain: false,
    });

    const testStore = createTestStore(true);
    const favourite = testStore.getState().favourites.items['OL82563W'];

    await render(
      <Provider store={testStore}>
        <PersonalNoteSection bookId="OL82563W" favourite={favourite} />
      </Provider>
    );

    await fireEvent.press(screen.getByTestId('take-photo-button'));

    await waitFor(() => {
      expect(screen.getByTestId('permission-denied-notice')).toBeTruthy();
      expect(screen.getByText('Camera permission denied')).toBeTruthy();
      expect(screen.getByText('Open Settings')).toBeTruthy();
    });
  });
});
