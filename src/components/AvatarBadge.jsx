import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function AvatarBadge({
  size = 38,
  iconName = 'person',
  iconSize,
  backgroundColor = colors.primarySoft,
  iconColor = colors.primary,
  style,
}) {
  const computedIconSize = iconSize || Math.round(size * 0.5);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        },
        style,
      ]}
    >
      <Ionicons name={iconName} size={computedIconSize} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
