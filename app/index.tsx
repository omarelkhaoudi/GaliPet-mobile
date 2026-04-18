import { Redirect } from 'expo-router';

import { useAuth } from '@/auth/auth-context';

export default function Index() {
  const { status } = useAuth();

  if (status === 'loading') {
    return null;
  }

  return <Redirect href={(status === 'authenticated' ? '/(tabs)/home' : '/login') as any} />;
}