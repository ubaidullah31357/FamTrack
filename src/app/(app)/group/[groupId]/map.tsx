import { useEffect, useMemo, useRef, useState } from "react";

import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import MapView, { Marker } from "react-native-maps";

import { useLocalSearchParams } from "expo-router";

import {
  listenToGroupLocations,
  SharedLocation,
} from "@/services/locationSharingService";

export default function GroupMapScreen() {
  const { groupId } = useLocalSearchParams<{
    groupId: string;
  }>();

  const [locations, setLocations] = useState<SharedLocation[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);

  const mapRef = useRef<MapView>(null);
  const activeLocations = useMemo(
    () =>
      locations.filter((item) => {
        if (!item.updatedAt) return true;
        return now - item.updatedAt.toMillis() < 5 * 60 * 1000;
      }),
    [locations, now],
  );

  useEffect(() => {
    const updateClock = () => setNow(Date.now());
    updateClock();

    const interval = setInterval(updateClock, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Listen to group location changes

  useEffect(() => {
    if (!groupId) return;

    let isActive = true;

    const unsubscribe = listenToGroupLocations(
      groupId,
      (updatedLocations) => {
        if (!isActive) return;

        setLocations(updatedLocations);
        setLoading(false);
        setError("");
      },
      (err) => {
        if (!isActive) return;

        console.error("Location listener error:", err);
        setError("Unable to load group locations.");
        setLoading(false);
      },
    );

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [groupId]);

  // Adjust the map to show all available members
  useEffect(() => {
    if (activeLocations.length === 0) return;

    const coordinates = activeLocations.map((item) => ({
      latitude: item.latitude,
      longitude: item.longitude,
    }));

    mapRef.current?.fitToCoordinates(coordinates, {
      edgePadding: {
        top: 80,
        right: 60,
        bottom: 80,
        left: 60,
      },
      animated: true,
    });
  }, [activeLocations]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1D684D" />
        <Text style={styles.message}>Loading group locations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (activeLocations.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>No Shared Locations Yet</Text>

        <Text style={styles.message}>
          Group members need to enable location tracking before their locations
          appear here.
        </Text>
      </View>
    );
  }

  const firstLocation = locations[0];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Live Group Locations</Text>

        <Text style={styles.subtitle}>
          {activeLocations.length} member
          {activeLocations.length === 1 ? "" : "s"} sharing location
        </Text>
      </View>

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: firstLocation.latitude,
          longitude: firstLocation.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
      >
        {activeLocations.map((item) => (
          <Marker
            key={item.userId}
            coordinate={{
              latitude: item.latitude,
              longitude: item.longitude,
            }}
            title={`Member ${item.userId.slice(0, 6)}`}
            description={
              item.updatedAt
                ? `Last updated: ${item.updatedAt.toDate().toLocaleTimeString()}`
                : "Location updating..."
            }
          />
        ))}
      </MapView>

      <View style={styles.memberPanel}>
        <Text style={styles.panelTitle}>Sharing Members</Text>

        {activeLocations.map((item) => (
          <View key={item.userId} style={styles.memberRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.userId.slice(0, 2).toUpperCase()}
              </Text>
            </View>

            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>
                Member {item.userId.slice(0, 6)}
              </Text>

              <Text style={styles.memberTime}>
                {item.updatedAt
                  ? `Updated ${item.updatedAt.toDate().toLocaleTimeString()}`
                  : "Waiting for update"}
              </Text>
            </View>

            <View style={styles.activeDot} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 30,
    flex: 1,
    backgroundColor: "#F4F7F0",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F4F7F0",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
  },
  heading: {
    fontSize: 23,
    fontWeight: "700",
    color: "#183D2D",
  },
  subtitle: {
    fontSize: 13,
    color: "#68786D",
    marginTop: 5,
  },
  map: {
    flex: 1,
    minHeight: 280,
  },
  memberPanel: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183D2D",
    marginBottom: 12,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#DDEBE2",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#1D684D",
    fontWeight: "700",
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontWeight: "600",
    color: "#183D2D",
  },
  memberTime: {
    fontSize: 11,
    color: "#879188",
    marginTop: 3,
  },
  activeDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#22C55E",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#183D2D",
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    color: "#68786D",
    textAlign: "center",
    marginTop: 10,
  },
  error: {
    color: "#DC2626",
    textAlign: "center",
  },
});
