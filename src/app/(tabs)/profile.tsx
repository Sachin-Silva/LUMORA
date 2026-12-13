import { StateView } from '@/components/StateView';
import { ScreenContainer } from '@/components/ScreenContainer';

export default function ProfileRoute() {
  return (
    <ScreenContainer>
      <StateView variant="empty" title="Reader profile" />
    </ScreenContainer>
  );
}
