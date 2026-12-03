import React from 'react';
import { View } from 'react-native';

import { palette } from './theme';

/**
 * FoundIt icon system — flat MaterialCommunityIcons on tinted tiles in
 * the screens, plus the beacon mark below: a magnifying glass disc
 * with two expanding signal rings, the app's refresh motif.
 */

/** The beacon — refresh motif: rings ping outward while a search sweeps. */
export function BeaconMark({ size = 30, color = palette.teal }: { size?: number; color?: string }) {
  const dot = size * 0.34;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size, height: size, borderRadius: size, borderWidth: 2, borderColor: color, opacity: 0.35 }} />
      <View style={{ position: 'absolute', width: size * 0.68, height: size * 0.68, borderRadius: size, borderWidth: 2, borderColor: color, opacity: 0.6 }} />
      <View style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: palette.amber }} />
    </View>
  );
}
