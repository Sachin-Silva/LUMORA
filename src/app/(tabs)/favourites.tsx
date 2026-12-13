import { StateView } from '@/components/StateView';
import { ScreenContainer } from '@/components/ScreenContainer';

export default function FavouritesRoute() {
  return (
    <ScreenContainer>
      <StateView variant="empty" title="Your reading list" />
    </ScreenContainer>
  );
}
