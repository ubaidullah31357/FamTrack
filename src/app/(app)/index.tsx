import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getAuthErrorMessage, useAuth } from "@/auth/auth-context";
import { useRouter } from "expo-router";

function getInitials(name: string | null | undefined) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "F"
  );
}

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createdAt = user?.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not available";

  const router = useRouter();

  const handleSignOut = async () => {
    setError(null);
    setBusy(true);
    try {
      await signOut();
    } catch (signOutError) {
      setError(getAuthErrorMessage(signOutError));
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>FAMTRACK ACCOUNT</Text>
              <Text style={styles.title}>Your profile</Text>
            </View>
            <View accessibilityLabel="Profile initials" style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(user?.displayName)}
              </Text>
            </View>
          </View>

          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeEyebrow}>YOU’RE ALL SET</Text>
            <Text style={styles.welcomeTitle}>
              Welcome
              {user?.displayName
                ? `, ${user.displayName.split(" ")[0]}`
                : " to FamTrack"}
              !
            </Text>
            <Text style={styles.welcomeDescription}>
              Your account is ready. Here are the details associated with your
              profile.
            </Text>
          </View>

          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>Account details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Full name</Text>
              <Text style={styles.detailValue}>
                {user?.displayName || "Not set"}
              </Text>
            </View>
            <View style={styles.separator} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email address</Text>
              <Text selectable style={styles.detailValue}>
                {user?.email || "Not available"}
              </Text>
            </View>
            <View style={styles.separator} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Member since</Text>
              <Text style={styles.detailValue}>{createdAt}</Text>
            </View>
            <View style={styles.separator} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Account ID</Text>
              <Text selectable style={styles.accountId}>
                {user?.uid || "Not available"}
              </Text>
            </View>
          </View>

          {error && (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {error}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => router.push("/(app)/group")}
            style={({ pressed }) => [
              styles.button,
              pressed && !busy && styles.buttonPressed,
              busy && styles.buttonDisabled,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#1D684D" />
            ) : (
              <Text style={styles.buttonText}>Visit Groups</Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.push("/(app)/tracking")}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Open Location Tracking</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={handleSignOut}
            style={({ pressed }) => [
              styles.button,
              pressed && !busy && styles.buttonPressed,
              busy && styles.buttonDisabled,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#1D684D" />
            ) : (
              <Text style={styles.buttonText}>Sign out</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F7F0",
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  content: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  eyebrow: {
    color: "#4C8064",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  title: {
    color: "#18392B",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 5,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#DDEBDD",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#1D684D",
    fontSize: 17,
    fontWeight: "800",
  },
  welcomeCard: {
    padding: 22,
    borderRadius: 22,
    backgroundColor: "#1D684D",
    gap: 9,
  },
  welcomeEyebrow: {
    color: "#C8E4CF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    lineHeight: 30,
    fontWeight: "800",
  },
  welcomeDescription: {
    color: "#E1F0E4",
    fontSize: 14,
    lineHeight: 21,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E8EEE7",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    color: "#1A3024",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 6,
  },
  detailRow: {
    paddingVertical: 14,
    gap: 5,
  },
  detailLabel: {
    color: "#758279",
    fontSize: 12,
    fontWeight: "600",
  },
  detailValue: {
    color: "#263D30",
    fontSize: 15,
    fontWeight: "700",
  },
  accountId: {
    color: "#263D30",
    fontSize: 12,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: "#EDF1EC",
  },
  error: {
    color: "#B42318",
    fontSize: 13,
    lineHeight: 19,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#D5E2D6",
    backgroundColor: "#FFFFFF",
  },
  buttonPressed: {
    backgroundColor: "#F0F6F0",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#1D684D",
    fontSize: 15,
    fontWeight: "800",
  },
});
