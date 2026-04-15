import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import RepeaterScreen from './components/RepeaterScreen';
import WelcomeScreen from './components/WelcomeScreen';

export default function App() {
  const [started, setStarted] = useState(false);

  const handleStart = useCallback(() => {
    setStarted(true);
  }, []);

  return (
    <View style={styles.root}>
      {started ? <RepeaterScreen /> : <WelcomeScreen onStart={handleStart} />}
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070b14',
  },
});
