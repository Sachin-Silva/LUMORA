import { StateView } from '@/components/StateView';
import { ScreenContainer } from '@/components/ScreenContainer';

export default function HomeRoute() {
  return (
    <ScreenContainer>
      <StateView variant="loading" title="Loading Discover feed..." />
    </ScreenContainer>
  );
}
