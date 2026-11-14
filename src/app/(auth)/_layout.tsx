import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/auth/auth-context';

export default function AuthLayout() {
  const { user, operationPending } = useAuth();

  if (user && !operationPending) {
    return <Redirect href="/(app)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
