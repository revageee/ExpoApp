import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import RepeaterScreen from './components/RepeaterScreen';

export default function App() {
  return (
    <View style={styles.root}>
      <RepeaterScreen />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
});
