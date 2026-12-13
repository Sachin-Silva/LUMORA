import { ScreenTransition } from '@/components/ScreenTransition';
import { HomeScreen } from '@/features/books/screens/HomeScreen';

export default function HomeRoute() {
  return (
    <ScreenTransition variant="tab">
      <HomeScreen />
    </ScreenTransition>
  );
}
