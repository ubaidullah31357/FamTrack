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
import { createGroup } from "@/services/groupService";
import { Feather } from "@expo/vector-icons";

export default function CreateGroupScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateGroup = async () => {
    const trimmedName = name.trim();

    // Validate group name
    if (trimmedName.length < 3) {
      setError("Group name must contain at least 3 characters.");
      return;
    }

    // Check authentication
    if (!user) {
      setError("Please sign in before creating a group.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Save group to Firestore
      const result = await createGroup(trimmedName, user.uid, description);

      // Show generated invitation code
      Alert.alert(
        "Group Created!",
        `Your group "${trimmedName}" has been created successfully.\n\nInvitation Code: ${result.inviteCode}`,
        [
          {
            text: "Continue",
            onPress: () => router.replace("/(app)/group"),
          },
        ],
      );
    } catch (err) {
      console.error("Create group error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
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
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backButton}>
              <Feather name="arrow-left" size={20} color="#1D684D" /> Back
            </Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Create a Group</Text>

            <Text style={styles.subtitle}>
              Create a private space for your friends and family.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Group Name *</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Family Circle"
                placeholderTextColor="#98A49B"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                maxLength={40}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Description (Optional)</Text>

              <TextInput
                style={[styles.input, styles.descriptionInput]}
                placeholder="What is this group for?"
                placeholderTextColor="#98A49B"
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
                maxLength={150}
              />
            </View>

            {/* Error */}
            {error !== "" && <Text style={styles.error}>{error}</Text>}

            {/* Submit */}
            <Pressable
              style={[styles.createButton, loading && styles.disabledButton]}
              onPress={handleCreateGroup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.createButtonText}>Create Group</Text>
              )}
            </Pressable>

            <Text style={styles.note}>
              You&apos;ll become the first member of this group. An invitation
              code will be generated for you.
            </Text>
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
    padding: 22,
  },
  backButton: {
    fontSize: 15,
    color: "#1D684D",
    fontWeight: "700",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  header: {
    marginTop: 35,
    marginBottom: 30,
    gap: 9,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#18392B",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#718076",
  },
  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    gap: 22,
    borderWidth: 1,
    borderColor: "#E8EEE7",
  },
  fieldGroup: {
    gap: 9,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#30463A",
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: "#E1E9E1",
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#18392B",
    backgroundColor: "#FBFCFA",
  },
  descriptionInput: {
    minHeight: 110,
    paddingTop: 14,
  },
  error: {
    color: "#B42318",
    fontSize: 13,
  },
  createButton: {
    minHeight: 55,
    backgroundColor: "#1D684D",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.7,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  note: {
    fontSize: 12,
    lineHeight: 19,
    color: "#89958C",
    textAlign: "center",
  },
});
