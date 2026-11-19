import * as Location from "expo-location";

// Request foreground location permission
export async function requestLocationPermission() {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (permission.status !== "granted") {
    throw new Error("Location permission was not granted.");
  }

  return permission;
}

// Get the current location once
export async function getCurrentLocation() {
  const servicesEnabled = await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    throw new Error("Please enable Location Services on your device.");
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return location;
}

// Continuously watch location while the app is open
export async function startLocationWatcher(
  onLocationUpdate: (location: Location.LocationObject) => void,
  onError: (message: string) => void,
) {
  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Balanced,
      distanceInterval: 10,
      timeInterval: 10000,
    },
    (location) => {
      onLocationUpdate(location);
    },
    (error) => {
      onError(error);
    },
  );

  return subscription;
}
