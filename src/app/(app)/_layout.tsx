import { Redirect, Stack } from "expo-router";

import { useAuth } from "@/auth/auth-context";

import { LocationTrackingProvider } from "@/context/LocationTrackingContext";

export default function AppLayout() {
  const { user } = useAuth();

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <LocationTrackingProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </LocationTrackingProvider>
  );
}
