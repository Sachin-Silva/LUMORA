require('@testing-library/react-native');

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
  isAvailableAsync: jest.fn().mockResolvedValue(true),
}));

jest.mock('expo-image', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Image: (props) =>
      React.createElement(View, { ...props, testID: props.testID ?? 'expo-image' }),
  };
});

jest.mock('@expo/vector-icons/Feather', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockFeather(props) {
    return React.createElement(Text, { testID: props.testID ?? `icon-${props.name}` }, props.name);
  };
});

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: (props) => React.createElement(View, props),
    },
    useSharedValue: (initial) => ({
      value: initial,
      set: (next) => {
        return next;
      },
    }),
    useAnimatedStyle: (fn) => fn(),
    withSpring: (val) => val,
    withSequence: (...vals) => vals[vals.length - 1],
  };
});
