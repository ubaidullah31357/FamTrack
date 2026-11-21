import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";

import { useAuth } from "@/auth/auth-context";
import { Group, listenToMyGroups } from "@/services/groupService";

// Avatar colors
const AVATAR_COLORS = ["#005D5B", "#F47745", "#42AD69", "#8A68B5", "#397BB5"];

export default function GroupsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [groups, setGroups] = useState<Group[]>([]);
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Listen to groups belonging to the current user
  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribe = listenToMyGroups(
      user.uid,
      (updatedGroups) => {
        setGroups(updatedGroups);

        // Expand the first group by default
        setExpandedGroupId((current) => {
          if (current && updatedGroups.some((group) => group.id === current)) {
            return current;
          }

          return updatedGroups[0]?.id ?? null;
        });

        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Groups listener error:", err);
        setError("Unable to load your groups.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  // Copy invitation code
  const handleCopyCode = async (code: string) => {
    try {
      await Clipboard.setStringAsync(code);

      Alert.alert("Copied!", "Invitation code copied to clipboard.");
    } catch {
      Alert.alert("Error", "Unable to copy invitation code.");
    }
  };

  // Share invitation code
  const handleShareCode = async (group: Group) => {
    try {
      await Share.share({
        message:
          `Join my FamTrack group "${group.name}"!\n\n` +
          `Invitation Code: ${group.inviteCode}\n\n` +
          "Open FamTrack and enter this code to join.",
      });
    } catch {
      Alert.alert("Error", "Unable to share invitation code.");
    }
  };

  // Expand or collapse a group
  const toggleGroup = (groupId: string) => {
    setExpandedGroupId((current) => (current === groupId ? null : groupId));
  };

  // Display member avatars
  const renderAvatars = (group: Group) => {
    const members = group.memberIds ?? [];

    // Show at most three member avatars
    const visibleMembers = members.slice(0, 3);

    return (
      <View style={styles.avatarStack}>
        {visibleMembers.map((memberId, index) => (
          <View
            key={memberId}
            style={[
              styles.avatar,
              {
                backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
                zIndex: 10 - index,
                marginLeft: index === 0 ? 0 : -9,
              },
            ]}
          >
            <Text style={styles.avatarText}>
              {memberId.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Groups</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.button}
            onPress={() => router.push("/(app)/group/create")}
          >
            <Text>
              <Feather name="plus" size={24} color="#fff" />
            </Text>
            <Text style={styles.buttonText}>Create Group</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push("/(app)/group/join")}
          >
            <Text>
              <Ionicons name="key-outline" size={24} color="#1D684D" />
            </Text>
            <Text style={styles.secondaryButtonText}>Join with Code</Text>
          </Pressable>
        </View>

        {/* Section Heading */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Communities</Text>

          <Text style={styles.groupCount}>
            {groups.length} {groups.length === 1 ? "group" : "groups"}
          </Text>
        </View>

        {/* Loading */}
        {loading && (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color="#1D684D" />
            <Text style={styles.stateText}>Loading your groups...</Text>
          </View>
        )}

        {/* Error */}
        {!loading && error !== "" && (
          <View style={styles.centerState}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Empty State */}
        {!loading && !error && groups.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>👨‍👩‍👧‍👦</Text>

            <Text style={styles.emptyTitle}>No groups yet</Text>

            <Text style={styles.emptyDescription}>
              Create a group or join one using an invitation code shared by your
              friends or family.
            </Text>

            <Pressable
              style={styles.emptyButton}
              onPress={() => router.push("/(app)/group/create")}
            >
              <Text style={styles.emptyButtonText}>
                Create Your First Group
              </Text>
            </Pressable>
          </View>
        )}

        {/* Group Cards */}
        {!loading &&
          !error &&
          groups.map((group) => {
            const isExpanded = expandedGroupId === group.id;

            const memberCount = group.memberIds?.length ?? 0;

            return (
              <View key={group.id} style={styles.groupCard}>
                {/* Group Header */}
                <Pressable
                  style={styles.groupHeader}
                  onPress={() => toggleGroup(group.id)}
                >
                  {renderAvatars(group)}

                  <View style={styles.groupInfo}>
                    <Text style={styles.groupName} numberOfLines={1}>
                      {group.name}
                    </Text>

                    <Text style={styles.memberCount}>
                      {memberCount} {memberCount === 1 ? "member" : "members"}
                    </Text>
                  </View>

                  <Text style={styles.chevron}>
                    {isExpanded ? (
                      <Feather name="chevron-right" size={20} color="#333333" />
                    ) : (
                      <Feather name="chevron-down" size={20} color="#333333" />
                    )}
                  </Text>
                </Pressable>

                {/* Expanded Invitation Section */}
                {isExpanded && (
                  <View style={styles.inviteSection}>
                    <View style={styles.inviteInfo}>
                      <Text style={styles.inviteLabel}>INVITE CODE</Text>

                      <Text style={styles.inviteCode}>{group.inviteCode}</Text>
                    </View>

                    <View style={styles.inviteActions}>
                      <Pressable
                        style={styles.copyButton}
                        onPress={() => handleCopyCode(group.inviteCode)}
                      >
                        <Text style={styles.copyIcon}>
                          <Feather name="copy" size={18} color="#111111" />
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.shareButton}
                        onPress={() => handleShareCode(group)}
                      >
                        <Text style={styles.shareIcon}>
                          <Feather name="share-2" size={18} color="#FFFFFF" />
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
                <Pressable
                  style={styles.mapButton}
                  onPress={() =>
                    router.push({
                      pathname: "/(app)/group/[groupId]/map",
                      params: {
                        groupId: group.id,
                      },
                    })
                  }
                >
                  <Text style={styles.mapButtonText}>View Live Map</Text>
                </Pressable>
              </View>
            );
          })}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F7F2",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#203B30",
  },

  subtitle: {
    fontSize: 13,
    color: "#7B8980",
    marginTop: 5,
  },

  headerIcon: {
    height: 46,
    width: 46,
    borderRadius: 16,
    backgroundColor: "#E2EEE4",
    alignItems: "center",
    justifyContent: "center",
  },

  headerIconText: {
    fontSize: 23,
  },

  actions: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
    marginBottom: 30,
    gap: 14,
  },
  button: {
    backgroundColor: "#1D684D",
    padding: 16,
    height: 130,
    flex: 1,
    maxWidth: 220,
    borderRadius: 30,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    height: 130,
    flex: 1,
    maxWidth: 220,
    borderRadius: 30,
    alignItems: "flex-start",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#1D684D",
  },
  secondaryButtonText: {
    color: "#1D684D",
    fontSize: 16,
    fontWeight: "700",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#263F33",
  },

  groupCount: {
    fontSize: 12,
    color: "#87938A",
  },

  groupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 29,
    padding: 16,
    marginBottom: 13,

    shadowColor: "#243D30",
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },

    elevation: 4,
  },

  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 40,
  },

  avatarStack: {
    flexDirection: "row",
    alignItems: "center",
    width: 83,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },

  groupInfo: {
    flex: 1,
    paddingLeft: 10,
  },

  groupName: {
    color: "#172B23",
    fontSize: 16,
    fontWeight: "600",
  },

  memberCount: {
    color: "#78877D",
    fontSize: 12,
    marginTop: 3,
  },

  chevron: {
    fontSize: 27,
    color: "#526C60",
    paddingHorizontal: 5,
  },

  inviteSection: {
    backgroundColor: "#DDF1EF",
    borderWidth: 1.5,
    borderColor: "#69C7C0",
    borderStyle: "dashed",
    borderRadius: 25,
    padding: 13,
    marginTop: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  inviteInfo: {
    flex: 1,
  },

  inviteLabel: {
    color: "#69827D",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 3,
  },

  inviteCode: {
    color: "#005D5B",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 2,
  },

  inviteActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  copyButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  copyIcon: {
    fontSize: 23,
    color: "#005D5B",
  },

  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#005D5B",
    alignItems: "center",
    justifyContent: "center",
  },

  shareIcon: {
    fontSize: 23,
    color: "#FFFFFF",
  },

  centerState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 45,
  },

  stateText: {
    color: "#78877D",
    marginTop: 12,
    fontSize: 13,
  },

  errorText: {
    color: "#D64545",
    fontSize: 14,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },

  emptyIcon: {
    fontSize: 42,
    marginBottom: 15,
  },

  emptyTitle: {
    color: "#203B30",
    fontSize: 19,
    fontWeight: "700",
  },

  emptyDescription: {
    textAlign: "center",
    color: "#7B8980",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 20,
  },

  emptyButton: {
    backgroundColor: "#1D684D",
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 12,
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  bottomSpace: {
    height: 20,
  },

  mapButton: {
    backgroundColor: "#1D684D",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  mapButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
