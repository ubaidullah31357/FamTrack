import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "@/auth/auth-context";
import { Group, listenToMyGroups } from "@/services/groupService";

export default function MapScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?.uid;

  useEffect(() => {
    if (!userId) return;

    const unsubscribe = listenToMyGroups(
      userId,
      (updatedGroups) => {
        setGroups(updatedGroups);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Map groups error:", err);
        setError("Unable to load your groups.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [userId]);

  const openGroupMap = (groupId: string) => {
    router.push({
      pathname: "/(app)/group/[groupId]/map",
      params: { groupId },
    });
  };

  const renderGroup = ({ item }: { item: Group }) => {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.groupCard,
          pressed && styles.cardPressed,
        ]}
        onPress={() => openGroupMap(item.id)}
      >
        <View style={styles.cardIcon}>
          <Ionicons name="people" size={25} color="#1D684D" />
        </View>

        <View style={styles.groupInfo}>
          <Text style={styles.groupName}>{item.name}</Text>

          <Text style={styles.memberCount}>
            {item.memberIds?.length ?? 0} members
          </Text>

          <View style={styles.liveRow}>
            <View style={styles.greenDot} />
            <Text style={styles.liveText}>Open live map</Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={22} color="#819087" />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Live Map</Text>
        <Text style={styles.subtitle}>
          Choose a group to see its shared locations.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Groups</Text>

        <Text style={styles.groupTotal}>{groups.length} groups</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1D684D" />
          <Text style={styles.loadingText}>Loading your groups...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={42} color="#DC2626" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : groups.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="map-outline" size={38} color="#1D684D" />
          </View>

          <Text style={styles.emptyTitle}>No Groups Yet</Text>

          <Text style={styles.emptyDescription}>
            Join or create a group first. Your group&apos;s shared locations
            will appear on its live map.
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => router.push("/(app)/group")}
          >
            <Text style={styles.buttonText}>Explore Groups</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(item) => item.id}
          renderItem={renderGroup}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F0",
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  header: {
    marginBottom: 30,
  },

  heading: {
    fontSize: 29,
    fontWeight: "800",
    color: "#183D2D",
  },

  subtitle: {
    fontSize: 14,
    color: "#718078",
    marginTop: 7,
    lineHeight: 21,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#183D2D",
  },

  groupTotal: {
    fontSize: 13,
    color: "#718078",
  },

  listContent: {
    paddingBottom: 120,
  },

  groupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EEE8",
  },

  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },

  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#E9F3EC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  groupInfo: {
    flex: 1,
  },

  groupName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183D2D",
  },

  memberCount: {
    fontSize: 12,
    color: "#819087",
    marginTop: 4,
  },

  liveRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
  },

  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#1D684D",
    marginRight: 6,
  },

  liveText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1D684D",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#718078",
    marginTop: 12,
  },

  errorText: {
    color: "#DC2626",
    marginTop: 12,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    marginTop: 25,
  },

  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#183D2D",
  },

  emptyDescription: {
    fontSize: 13,
    color: "#718078",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 22,
  },

  button: {
    backgroundColor: "#1D684D",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
