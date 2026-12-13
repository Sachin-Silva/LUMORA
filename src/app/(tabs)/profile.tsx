import { ScreenTransition } from '@/components/ScreenTransition';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';

export default function ProfileRoute() {
  return (
    <ScreenTransition variant="tab">
      <ProfileScreen />
    </ScreenTransition>
  );
}
