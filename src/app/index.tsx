import { Redirect } from 'expo-router';

import { useAuth } from '@/auth/auth-context';

export default function IndexScreen() {
  const { user } = useAuth();

  return <Redirect href={user ? '/(app)' : '/(auth)/login'} />;
}
