import { Stack } from "expo-router";

import { AuthProvider, useAuth } from "@/auth/auth-context";
import { BrandSplash } from "@/components/brand-splash";

function RootNavigator() {
  const { loading } = useAuth();

  if (loading) {
    return <BrandSplash />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
