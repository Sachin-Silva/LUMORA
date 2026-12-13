import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';

interface BookCoverProps {
  uri: string | null;
  title: string;
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
}

export function BookCover({ uri, title, width, height, style }: BookCoverProps) {
  const theme = useAppTheme();

  if (uri) {
    return (
      <View
        style={[
          styles.frame,
          {
            width,
            height,
            borderRadius: theme.radii.sm,
            backgroundColor: theme.colors.surfaceElevated,
          },
          style,
        ]}
      >
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.frame,
        styles.placeholder,
        {
          width,
          height,
          borderRadius: theme.radii.sm,
          backgroundColor: theme.colors.primarySoft,
          borderColor: theme.colors.border,
          padding: theme.spacing.xs,
        },
        style,
      ]}
    >
      <Feather name="book" size={Math.max(20, Math.round(width * 0.28))} color={theme.colors.primary} />
      <Text
        numberOfLines={2}
        style={[
          theme.typography.micro,
          {
            color: theme.colors.primary,
            textAlign: 'center',
            marginTop: 6,
          },
        ]}
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  placeholder: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
