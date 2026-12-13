import { useLocalSearchParams } from 'expo-router';

import { ScreenTransition } from '@/components/ScreenTransition';
import { BookDetailsScreen } from '@/features/books/screens/BookDetailsScreen';
import { PersonalNoteSection } from '@/features/notes/components/PersonalNoteSection';
import type { BookDetailsParams } from '@/navigation/routes';

export default function BookDetailsRoute() {
  const { id } = useLocalSearchParams<BookDetailsParams>();
  const normalizedId = Array.isArray(id) ? id[0] : id ?? '';

  return (
    <ScreenTransition variant="slide">
      <BookDetailsScreen
        bookId={normalizedId}
        renderPersonalNotes={(favourite) => (
          <PersonalNoteSection bookId={normalizedId} favourite={favourite} />
        )}
      />
    </ScreenTransition>
  );
}
