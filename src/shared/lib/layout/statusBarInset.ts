import { Platform, StatusBar as RNStatusBar } from 'react-native';

export function getRepeaterHeaderTop(): number {
  if (Platform.OS === 'android') {
    return (RNStatusBar.currentHeight ?? 0) + 8;
  }
  if (Platform.OS === 'ios') {
    return 48;
  }
  return 12;
}

export function getWelcomeContentTop(): number {
  if (Platform.OS === 'android') {
    return (RNStatusBar.currentHeight ?? 0) + 20;
  }
  if (Platform.OS === 'ios') {
    return 56;
  }
  return 24;
}
