import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/auth/auth-context";
import { joinGroup } from "@/services/groupService";
import { Feather } from "@expo/vector-icons";

export default function JoinGroupScreen() {
  const router = useRouter();

  const { user } = useAuth();

  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinGroup = async () => {
    setError("");

    const code = inviteCode.trim().toUpperCase();

    if (!code) {
      setError("Please enter an invitation code.");
      return;
    }

    if (!user) {
      setError("Please log in before joining a group.");
      return;
    }

    try {
      setLoading(true);

      await joinGroup(code, user.uid);

      Alert.alert("Successfully Joined!", "You have joined the group.", [
        {
          text: "Continue",
          onPress: () => {
            router.replace("/(app)/group");
          },
        },
      ]);
    } catch (err: any) {
      console.error("Join group error:", err);

      setError(err.message || "Unable to join the group.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <Text style={styles.backText}>
                <Feather name="arrow-left" size={22} color="#1D684D" />
              </Text>
            </Pressable>

            <Text style={styles.headerTitle}>Join Group</Text>
          </View>

          {/* Main Content */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Text style={styles.groupIcon}>👥</Text>
            </View>

            <Text style={styles.title}>Join your people</Text>

            <Text style={styles.subtitle}>
              Enter the invitation code shared by your friend or family member
              to join their group.
            </Text>

            {/* Form Card */}
            <View style={styles.card}>
              <Text style={styles.label}>Invitation Code</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. K8M2PQ7A"
                placeholderTextColor="#9AA69F"
                value={inviteCode}
                onChangeText={(value) => {
                  setInviteCode(
                    value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
                  );
                  setError("");
                }}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={20}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Pressable
                style={[styles.joinButton, loading && styles.disabledButton]}
                onPress={handleJoinGroup}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.joinButtonText}>Join Group</Text>
                )}
              </Pressable>
            </View>

            {/* Information */}
            <View style={styles.infoBox}>
              <Text style={styles.infoIcon}>ⓘ</Text>

              <Text style={styles.infoText}>
                Ask a group member to share their invitation code with you. Once
                you join, the group will appear on your Groups screen.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F7F0",
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingBottom: 30,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  backText: {
    fontSize: 25,
    color: "#1D684D",
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#203B30",
    marginLeft: 16,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 40,
  },

  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#DDECE1",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 22,
  },

  groupIcon: {
    fontSize: 36,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#203B30",
    textAlign: "center",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: "#748078",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#30483B",
    marginBottom: 10,
  },

  input: {
    height: 56,
    borderWidth: 1,
    borderColor: "#DCE5DE",
    borderRadius: 13,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#203B30",
    backgroundColor: "#FAFCFA",
  },

  errorText: {
    color: "#D64545",
    fontSize: 13,
    marginTop: 10,
  },

  joinButton: {
    height: 54,
    backgroundColor: "#1D684D",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },

  disabledButton: {
    opacity: 0.65,
  },

  joinButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  infoBox: {
    flexDirection: "row",
    backgroundColor: "#E8F0E9",
    padding: 16,
    borderRadius: 14,
    marginTop: 24,
    gap: 10,
  },

  infoIcon: {
    fontSize: 18,
    color: "#1D684D",
  },

  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: "#52685A",
  },
});
