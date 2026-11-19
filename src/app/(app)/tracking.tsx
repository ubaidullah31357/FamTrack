import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useLocationTracking } from "@/context/LocationTrackingContext";

export default function TrackingScreen() {
  const { location, tracking, loading, error, startTracking, stopTracking } =
    useLocationTracking();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Location Tracking</Text>

      <Text style={styles.subtitle}>
        Share your current location with your group.
      </Text>

      {/* Tracking Status Card */}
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
            ? "Your device is receiving location updates and sharing them with your groups."
            : "Start tracking to get your current GPS location and share it with your groups."}
        </Text>
      </View>

      {/* Current Location Card */}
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

      {/* Error Message */}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Start / Stop Button */}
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
          onPress={tracking ? stopTracking : startTracking}
        >
          <Text style={styles.buttonText}>
            {tracking ? "Stop Tracking" : "Start Tracking"}
          </Text>
        </Pressable>
      )}

      {/* Information */}
      <Text style={styles.note}>
        {tracking
          ? "Your location is being shared with your groups while FamTrack remains open."
          : "Start tracking to share your current location with your groups."}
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
    lineHeight: 19,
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
