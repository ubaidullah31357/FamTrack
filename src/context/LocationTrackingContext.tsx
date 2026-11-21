import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import * as Location from "expo-location";

import { useAuth } from "@/auth/auth-context";

import {
  getCurrentLocation,
  requestLocationPermission,
  startLocationWatcher,
} from "@/services/locationService";

import {
  getMyGroupIds,
  publishLocationToGroups,
  removeMyLocationsFromGroups,
} from "@/services/locationSharingService";

type LocationTrackingContextType = {
  location: Location.LocationObject | null;
  tracking: boolean;
  loading: boolean;
  error: string;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
};

const LocationTrackingContext = createContext<
  LocationTrackingContextType | undefined
>(undefined);

export function LocationTrackingProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const userId = user?.uid;

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );

  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const groupIdsRef = useRef<string[]>([]);
  const lastPublishedAtRef = useRef(0);

  const trackingRef = useRef(false);
  const startingRef = useRef(false);
  const mountedRef = useRef(false);

  // This cleanup runs when the provider unmounts,
  // not when the user changes screens.
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      trackingRef.current = false;

      subscriptionRef.current?.remove();
      subscriptionRef.current = null;

      // Do NOT delete Firestore locations here.
      // Navigating between screens must preserve sharing.
    };
  }, []);

  // Stop the old user's watcher if the authenticated user changes.
  useEffect(() => {
    return () => {
      trackingRef.current = false;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
      groupIdsRef.current = [];
      lastPublishedAtRef.current = 0;
      setTracking(false);
      setLocation(null);
      setError("");
    };
  }, [userId]);

  const startTracking = async () => {
    if (trackingRef.current || startingRef.current) return;

    if (!userId) {
      setError("Please log in to share your location.");
      return;
    }

    startingRef.current = true;
    setLoading(true);
    setError("");

    try {
      await requestLocationPermission();

      const groupIds = await getMyGroupIds(userId);

      if (groupIds.length === 0) {
        throw new Error(
          "You must join or create a group before sharing your location.",
        );
      }

      const currentLocation = await getCurrentLocation();

      if (!mountedRef.current) return;

      setLocation(currentLocation);

      // Publish the first location immediately.
      await publishLocationToGroups(userId, groupIds, currentLocation);

      if (!mountedRef.current) return;

      groupIdsRef.current = groupIds;
      lastPublishedAtRef.current = Date.now();

      trackingRef.current = true;
      setTracking(true);

      // Continue receiving GPS updates while navigating screens.
      const subscription = await startLocationWatcher(
        (newLocation) => {
          if (!trackingRef.current || !mountedRef.current) return;

          setLocation(newLocation);

          const now = Date.now();

          // Publish approximately every 10 seconds.
          if (now - lastPublishedAtRef.current >= 10000) {
            lastPublishedAtRef.current = now;

            publishLocationToGroups(
              userId,
              groupIdsRef.current,
              newLocation,
            ).catch((err) => {
              console.error("Location publishing error:", err);
              if (mountedRef.current) {
                setError("Unable to update your shared location.");
              }
            });
          }
        },
        (message) => {
          console.error("GPS watcher error:", message);

          if (mountedRef.current) {
            setError(message);
          }
        },
      );

      if (!mountedRef.current || !trackingRef.current) {
        subscription.remove();
      } else {
        subscriptionRef.current = subscription;
      }
    } catch (err: any) {
      trackingRef.current = false;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;

      if (mountedRef.current) {
        setTracking(false);
        setError(err?.message || "Unable to start GPS tracking.");
      }
    } finally {
      startingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  const stopTracking = async () => {
    trackingRef.current = false;

    subscriptionRef.current?.remove();
    subscriptionRef.current = null;

    setTracking(false);
    setError("");

    try {
      if (userId) {
        const groupIds =
          groupIdsRef.current.length > 0
            ? groupIdsRef.current
            : await getMyGroupIds(userId);

        await removeMyLocationsFromGroups(userId, groupIds);
        groupIdsRef.current = [];
      }
    } catch (err) {
      console.error("Location removal error:", err);
      setError("Tracking stopped, but location cleanup failed.");
    }
  };

  return (
    <LocationTrackingContext.Provider
      value={{
        location,
        tracking,
        loading,
        error,
        startTracking,
        stopTracking,
      }}
    >
      {children}
    </LocationTrackingContext.Provider>
  );
}

export function useLocationTracking() {
  const context = useContext(LocationTrackingContext);

  if (!context) {
    throw new Error(
      "useLocationTracking must be used inside LocationTrackingProvider.",
    );
  }

  return context;
}
