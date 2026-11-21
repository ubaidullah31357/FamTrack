import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/auth/auth-context";
import { useLocationTracking } from "@/context/LocationTrackingContext";
import { Group, listenToMyGroups } from "@/services/groupService";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { location, tracking, loading, error, startTracking, stopTracking } =
    useLocationTracking();

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    return listenToMyGroups(
      user.uid,
      (updatedGroups) => {
        setGroups(updatedGroups);
        setGroupsLoading(false);
      },
      () => setGroupsLoading(false),
    );
  }, [user?.uid]);

  const firstName = user?.displayName?.trim().split(/\s+/)[0] || "there";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FAMTRACK</Text>
            <Text style={styles.title}>Hi, {firstName}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/(app)/profile")}
            style={({ pressed }) => [
              styles.avatar,
              pressed && styles.avatarPressed,
            ]}
          >
            <Text style={styles.avatarText}>
              {(firstName[0] || "F").toUpperCase()}
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.sharingCard,
            tracking ? styles.sharingCardActive : styles.sharingCardInactive,
          ]}
        >
          <View style={styles.sharingHeader}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: tracking ? "#86D6A5" : "#C9D7CE" },
              ]}
            />
            <Text style={styles.statusLabel}>
              {tracking ? "Location sharing is active" : "Location sharing is off"}
            </Text>
          </View>

          {location && (
            <Text style={styles.locationSummary}>
              Updated {new Date(location.timestamp).toLocaleTimeString()}
            </Text>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={tracking ? stopTracking : startTracking}
            style={({ pressed }) => [
              styles.sharingButton,
              pressed && !loading && styles.sharingButtonPressed,
              loading && styles.disabled,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name={tracking ? "pause-circle-outline" : "navigate-outline"}
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.sharingButtonText}>
                  {tracking ? "Stop sharing" : "Start sharing"}
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(app)/map")}
          style={({ pressed }) => [
            styles.mapCard,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.mapIcon}>
            <Ionicons name="map-outline" size={25} color="#1D684D" />
          </View>
          <View style={styles.mapContent}>
            <Text style={styles.mapTitle}>Open live map</Text>
            <Text style={styles.mapDescription}>
              See where the people in your groups are sharing.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={21} color="#819087" />
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your groups</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/group")}
          >
            <Text style={styles.sectionLink}>View all</Text>
          </Pressable>
        </View>

        {groupsLoading ? (
          <View style={styles.sectionState}>
            <ActivityIndicator color="#1D684D" />
          </View>
        ) : groups.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="people-outline" size={28} color="#1D684D" />
            </View>
            <Text style={styles.emptyTitle}>No groups yet</Text>
            <Text style={styles.emptyDescription}>
              Create or join a group to start sharing locations.
            </Text>
          </View>
        ) : (
          groups.slice(0, 3).map((group) => (
            <Pressable
              key={group.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/(app)/group/[groupId]/map",
                  params: { groupId: group.id },
                })
              }
              style={({ pressed }) => [
                styles.groupCard,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.groupIcon}>
                <Ionicons name="people" size={21} color="#1D684D" />
              </View>
              <View style={styles.groupContent}>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.groupMeta}>
                  {group.memberIds?.length ?? 0}{" "}
                  {(group.memberIds?.length ?? 0) === 1 ? "member" : "members"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#819087" />
            </Pressable>
          ))
        )}

        <View style={styles.quickActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/group/create")}
            style={({ pressed }) => [
              styles.quickAction,
              pressed && styles.cardPressed,
            ]}
          >
            <Ionicons name="add-circle-outline" size={22} color="#1D684D" />
            <Text style={styles.quickActionText}>Create</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/group/join")}
            style={({ pressed }) => [
              styles.quickAction,
              pressed && styles.cardPressed,
            ]}
          >
            <Ionicons name="key-outline" size={22} color="#1D684D" />
            <Text style={styles.quickActionText}>Join</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F4F7F0" },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 110,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: {
    color: "#4C8064",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  title: {
    color: "#18392B",
    fontSize: 29,
    fontWeight: "800",
    marginTop: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#DDEBDD",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPressed: { opacity: 0.75 },
  avatarText: { color: "#1D684D", fontSize: 17, fontWeight: "800" },
  sharingCard: {
    borderRadius: 22,
    padding: 18,
  },
  sharingCardActive: { backgroundColor: "#1D684D" },
  sharingCardInactive: { backgroundColor: "#3F5F50" },
  sharingHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 9,
  },
  statusLabel: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  locationSummary: {
    color: "#DCEADF",
    fontSize: 12,
    marginTop: 8,
  },
  errorText: {
    color: "#FFE1DE",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  sharingButton: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.16)",
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  sharingButtonPressed: { opacity: 0.8 },
  disabled: { opacity: 0.65 },
  sharingButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  mapCard: {
    minHeight: 82,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EEE7",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  cardPressed: { opacity: 0.72 },
  mapIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
  },
  mapContent: { flex: 1, marginHorizontal: 12 },
  mapTitle: { color: "#18392B", fontSize: 16, fontWeight: "800" },
  mapDescription: {
    color: "#718076",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  sectionTitle: { color: "#18392B", fontSize: 18, fontWeight: "800" },
  sectionLink: { color: "#1D684D", fontSize: 13, fontWeight: "800" },
  sectionState: {
    height: 70,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8EEE7",
    padding: 18,
    alignItems: "center",
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: "#18392B",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 10,
  },
  emptyDescription: {
    color: "#718076",
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  groupCard: {
    minHeight: 68,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EEE7",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  groupIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
  },
  groupContent: { flex: 1, marginHorizontal: 12 },
  groupName: { color: "#18392B", fontSize: 15, fontWeight: "800" },
  groupMeta: { color: "#819087", fontSize: 12, marginTop: 3 },
  quickActions: {
    flexDirection: "row",
    gap: 12,
  },
  quickAction: {
    flex: 1,
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E4DA",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  quickActionText: { color: "#1D684D", fontSize: 14, fontWeight: "800" },
});
