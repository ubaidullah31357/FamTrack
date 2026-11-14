import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { FamTrackBrand } from "./famtrack-brand";

export function BrandSplash() {
  return (
    <View style={styles.container}>
      {/* <Image
        source={require("../../assets/images/bg-splash.jpg")}
        style={styles.background}
        resizeMode="cover"
      /> */}
      <View style={styles.center}>
        <FamTrackBrand />
        <Text style={styles.tagline}>Your family, in sync.</Text>
      </View>
      <ActivityIndicator
        color="#1D684D"
        size="small"
        style={styles.indicator}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F7F0",
  },
  center: {
    alignItems: "center",
    gap: 14,
  },
  tagline: {
    color: "#68786D",
    fontSize: 15,
  },
  indicator: {
    position: "absolute",
    bottom: 56,
  },
  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
});
