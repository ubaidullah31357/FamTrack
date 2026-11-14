import { StyleSheet, Text, View } from 'react-native';

export function FamTrackBrand() {
  return (
    <View style={styles.brand}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.mark}> 
        <View style={[styles.person, styles.leftPerson]}>
          <View style={styles.smallHead} />
          <View style={styles.smallBody} />
        </View>
        <View style={[styles.person, styles.centerPerson]}>
          <View style={styles.largeHead} />
          <View style={styles.largeBody} />
        </View>
        <View style={[styles.person, styles.rightPerson]}>
          <View style={styles.smallHead} />
          <View style={styles.smallBody} />
        </View>
      </View>
      <Text style={styles.wordmark}>FamTrack</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  mark: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#1D684D',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  person: {
    position: 'absolute',
    alignItems: 'center',
  },
  leftPerson: {
    left: 7,
    top: 17,
  },
  centerPerson: {
    top: 8,
  },
  rightPerson: {
    right: 7,
    top: 17,
  },
  smallHead: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E8F4E9',
  },
  largeHead: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  smallBody: {
    width: 11,
    height: 8,
    marginTop: 2,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: '#E8F4E9',
  },
  largeBody: {
    width: 15,
    height: 12,
    marginTop: 2,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  wordmark: {
    color: '#18392B',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
});
