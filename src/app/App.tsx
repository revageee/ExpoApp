import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { RepeaterPage, WelcomePage } from '../pages';
import { appStyles as styles } from './App.styles';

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
      {started ? <RepeaterPage onBack={handleBackToWelcome} /> : <WelcomePage onStart={handleStart} />}
      <StatusBar style="light" />
    </View>
  );
}
