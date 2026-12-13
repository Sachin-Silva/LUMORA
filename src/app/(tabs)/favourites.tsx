import { ScreenTransition } from '@/components/ScreenTransition';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';

export default function FavouritesRoute() {
  return (
    <ScreenTransition variant="tab">
      <FavouritesScreen />
    </ScreenTransition>
  );
}
