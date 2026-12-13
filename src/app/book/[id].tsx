import { useLocalSearchParams } from 'expo-router';

import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import type { BookDetailsParams } from '@/navigation/routes';

export default function BookDetailsRoute() {
  const { id } = useLocalSearchParams<BookDetailsParams>();

  return (
    <ScreenContainer>
      <StateView variant="loading" title={`Loading book ${id ?? ''}...`} />
    </ScreenContainer>
  );
}
