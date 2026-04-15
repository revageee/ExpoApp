import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { appStyles as styles } from './App.styles';
import RepeaterScreen from './components/RepeaterScreen';
import WelcomeScreen from './components/WelcomeScreen';

export default function App() {
  const [started, setStarted] = useState(false);

  const handleStart = useCallback(() => {
    setStarted(true);
  }, []);

  const handleBackToWelcome = useCallback(() => {
    setStarted(false);
  }, []);

  return (
    <View style={styles.root}>
      {started ? <RepeaterScreen onBack={handleBackToWelcome} /> : <WelcomeScreen onStart={handleStart} />}
      <StatusBar style="light" />
    </View>
  );
}
