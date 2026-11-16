import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GroupsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Groups</Text>
        <Text style={styles.subtitle}>
          Manage your friends and family groups.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.button} onPress={() => router.push("/")}>
          <Text style={styles.buttonText}>+ Create Group</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          // onPress={() => router.push("")}
        >
          <Text style={styles.secondaryButtonText}>Join Group</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F0",
    padding: 22,
  },
  header: {
    marginTop: 20,
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#18392B",
  },
  subtitle: {
    fontSize: 14,
    color: "#718076",
  },
  actions: {
    marginTop: 30,
    gap: 14,
  },
  button: {
    backgroundColor: "#1D684D",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1D684D",
  },
  secondaryButtonText: {
    color: "#1D684D",
    fontSize: 15,
    fontWeight: "700",
  },
});
