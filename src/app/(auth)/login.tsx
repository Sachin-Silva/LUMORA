import { ScreenTransition } from '@/components/ScreenTransition';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';

export default function LoginRoute() {
  return (
    <ScreenTransition variant="fade">
      <LoginScreen />
    </ScreenTransition>
  );
}
