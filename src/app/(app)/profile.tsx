import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/auth-context";
import { auth } from "@/auth/firebase";
import { useLocationTracking } from "@/context/LocationTrackingContext";

export default function MeScreen() {
  const { user } = useAuth();
  const { tracking, loading, startTracking, stopTracking } =
    useLocationTracking();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out of FamTrack?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            if (tracking) {
              await stopTracking();
            }

            await signOut(auth);
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Unable to log out. Please try again.");
          }
        },
      },
    ]);
  };

  const displayName = user?.displayName || "FamTrack User";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Profile</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <Text style={styles.name}>{displayName}</Text>

        <Text style={styles.email}>{user?.email || "No email available"}</Text>

        <View style={styles.statusBadge}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: tracking ? "#16A34A" : "#9CA3AF",
              },
            ]}
          />

          <Text style={styles.statusText}>
            {tracking ? "Location sharing is ON" : "Location sharing is OFF"}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.privacyIcon}>
          <Ionicons name="shield-checkmark-outline" size={22} color="#1D684D" />
        </View>
        <View style={styles.privacyContent}>
          <Text style={styles.privacyTitle}>Location Privacy</Text>

          <Text style={styles.privacyDescription}>
            You control when your location is shared. Members of your groups can
            see your shared location while tracking is on. FamTrack uses
            foreground location tracking only.
          </Text>
          <Pressable
            disabled={loading}
            style={[
              styles.sharingButton,
              tracking ? styles.stopButton : styles.startButton,
              loading && styles.disabledButton,
            ]}
            onPress={tracking ? stopTracking : startTracking}
          >
            <Text style={styles.sharingButtonText}>
              {loading
                ? "Please wait..."
                : tracking
                  ? "Stop Sharing"
                  : "Start Sharing"}
            </Text>
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={21} color="#DC2626" />

        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>

      <Text style={styles.version}>FamTrack · Version 1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F0",
    padding: 20,
    paddingTop: 60,
  },

  heading: {
    fontSize: 29,
    fontWeight: "800",
    color: "#183D2D",
    marginBottom: 25,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: "#1D684D",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  avatarText: {
    fontSize: 35,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  name: {
    fontSize: 21,
    fontWeight: "800",
    color: "#183D2D",
  },

  email: {
    fontSize: 13,
    color: "#819087",
    marginTop: 6,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F1",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginTop: 18,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },

  statusText: {
    fontSize: 12,
    color: "#52645A",
    fontWeight: "600",
  },

  infoCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    marginTop: 20,
    alignItems: "center",
  },

  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#183D2D",
  },

  infoDescription: {
    fontSize: 12,
    color: "#819087",
    lineHeight: 18,
    marginTop: 5,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1DADA",
    borderRadius: 15,
    padding: 16,
    marginTop: 25,
    gap: 10,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#DC2626",
  },

  version: {
    textAlign: "center",
    color: "#A0AAA3",
    fontSize: 11,
    marginTop: 30,
  },

  privacyCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E5EDE7",
    shadowColor: "#183D2D",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  privacyIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#E9F3EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  privacyContent: {
    flex: 1,
  },

  privacyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183D2D",
    marginBottom: 7,
  },

  privacyDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#718078",
  },

  sharingButton: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 20,
  },

  startButton: {
    backgroundColor: "#1D684D",
  },

  stopButton: {
    backgroundColor: "#DC2626",
  },

  disabledButton: {
    opacity: 0.6,
  },

  sharingButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
