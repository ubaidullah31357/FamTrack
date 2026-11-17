import { useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import * as Location from "expo-location";

import {
  getCurrentLocation,
  requestLocationPermission,
  startLocationWatcher,
} from "@/services/locationService";

export default function TrackingScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );

  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const trackingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      trackingRef.current = false;

      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, []);

  const handleStartTracking = async () => {
    if (trackingRef.current || loading) return;

    setLoading(true);
    setError("");

    try {
      // 1. Request permission
      await requestLocationPermission();

      // 2. Get the initial GPS location
      const currentLocation = await getCurrentLocation();

      if (!mountedRef.current) return;

      setLocation(currentLocation);

      trackingRef.current = true;
      setTracking(true);

      // 3. Start continuous GPS updates
      const subscription = await startLocationWatcher(
        (newLocation) => {
          if (mountedRef.current && trackingRef.current) {
            setLocation(newLocation);
          }
        },
        (message) => {
          if (mountedRef.current) {
            setError(message);
          }
        },
      );

      // Handle stopping or leaving the screen
      // while the watcher was being initialized.
      if (!mountedRef.current || !trackingRef.current) {
        subscription.remove();
      } else {
        subscriptionRef.current = subscription;
      }
    } catch (err: any) {
      trackingRef.current = false;

      if (mountedRef.current) {
        setTracking(false);
        setError(err?.message || "Unable to start GPS tracking.");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  const handleStopTracking = () => {
    trackingRef.current = false;

    subscriptionRef.current?.remove();
    subscriptionRef.current = null;

    setTracking(false);
    setError("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Location Tracking</Text>

      <Text style={styles.subtitle}>
        Share your current location with your group.
      </Text>

      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: tracking ? "#22C55E" : "#9CA3AF",
              },
            ]}
          />

          <Text style={styles.statusText}>
            {tracking ? "GPS Tracking Active" : "GPS Tracking Stopped"}
          </Text>
        </View>

        <Text style={styles.statusDescription}>
          {tracking
            ? "Your device is receiving location updates."
            : "Start tracking to get your current GPS location."}
        </Text>
      </View>

      <View style={styles.locationCard}>
        <Text style={styles.cardTitle}>Your Current Location</Text>

        {location ? (
          <>
            <Text style={styles.label}>Latitude</Text>
            <Text style={styles.value}>
              {location.coords.latitude.toFixed(6)}
            </Text>

            <Text style={styles.label}>Longitude</Text>
            <Text style={styles.value}>
              {location.coords.longitude.toFixed(6)}
            </Text>

            <Text style={styles.label}>Accuracy</Text>
            <Text style={styles.value}>
              {location.coords.accuracy != null
                ? `±${location.coords.accuracy.toFixed(1)} metres`
                : "Unavailable"}
            </Text>

            <Text style={styles.label}>Last Updated</Text>
            <Text style={styles.value}>
              {new Date(location.timestamp).toLocaleTimeString()}
            </Text>
          </>
        ) : (
          <Text style={styles.placeholder}>
            Your location will appear here.
          </Text>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" color="#1D684D" />
      ) : (
        <Pressable
          style={[
            styles.button,
            {
              backgroundColor: tracking ? "#DC2626" : "#1D684D",
            },
          ]}
          onPress={tracking ? handleStopTracking : handleStartTracking}
        >
          <Text style={styles.buttonText}>
            {tracking ? "Stop Tracking" : "Start Tracking"}
          </Text>
        </Pressable>
      )}

      <Text style={styles.note}>
        Location updates are received while FamTrack remains open. Leaving this
        screen stops tracking.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F0",
    padding: 22,
    justifyContent: "center",
  },
  heading: {
    fontSize: 27,
    fontWeight: "700",
    color: "#183D2D",
  },
  subtitle: {
    fontSize: 14,
    color: "#68786D",
    marginTop: 7,
    marginBottom: 25,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 18,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 9,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183D2D",
  },
  statusDescription: {
    color: "#68786D",
    marginTop: 10,
    fontSize: 13,
  },
  locationCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#183D2D",
    marginBottom: 18,
  },
  label: {
    color: "#7B887F",
    fontSize: 12,
    marginTop: 12,
  },
  value: {
    color: "#183D2D",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  placeholder: {
    color: "#8A958D",
    fontSize: 14,
  },
  button: {
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  error: {
    color: "#DC2626",
    marginBottom: 15,
    textAlign: "center",
  },
  note: {
    color: "#7B887F",
    fontSize: 12,
    textAlign: "center",
    marginTop: 18,
    lineHeight: 18,
  },
});
