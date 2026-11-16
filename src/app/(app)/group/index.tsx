import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GroupsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Groups</Text>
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
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
    gap: 14,
  },
  button: {
    backgroundColor: "#1D684D",
    padding: 16,
    height: 130,
    width: 160,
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
    width: 160,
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
});
