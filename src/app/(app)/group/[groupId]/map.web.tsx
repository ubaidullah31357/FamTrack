import { StyleSheet, Text, View } from "react-native";

export default function GroupMapWeb() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FamTrack Live Map</Text>

      <Text style={styles.description}>
        Live location maps are available in the FamTrack Android app.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F0",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#183D2D",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#1D684D",
    textAlign: "center",
  },
});
