import { ActivityIndicator, Text, View } from 'react-native';
import Rive, { Alignment, Fit, type RNRiveError } from 'rive-react-native';
import { STATE_MACHINE } from '../hooks/repeaterConstants';
import { getRepeaterHeaderTop } from '../hooks/repeaterLayout';
import { useRepeaterVoice } from '../hooks/useRepeaterVoice';
import { RepeaterBackHeader } from './RepeaterBackHeader';
import { repeaterStyles as styles } from './RepeaterScreen.styles';

type Props = {
  onBack?: () => void;
};

export default function RepeaterScreen({ onBack }: Props) {
  const { riveRef, riveUri, perm, error, onRivePlay, onRiveError } = useRepeaterVoice();
  const headerTop = getRepeaterHeaderTop();
  const back = onBack != null ? <RepeaterBackHeader onBack={onBack} paddingTop={headerTop} /> : null;

  if (error) {
    return (
      <View style={styles.shell}>
        {back}
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
        </View>
      </View>
    );
  }

  if (!riveUri || perm === 'unknown') {
    return (
      <View style={styles.shell}>
        {back}
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={styles.hint}>Завантаження…</Text>
        </View>
      </View>
    );
  }

  if (perm === 'denied') {
    return (
      <View style={styles.shell}>
        {back}
        <View style={styles.center}>
          <Text style={styles.error}>Потрібен дозвіл на мікрофон. Увімкни його в налаштуваннях системи.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.shell}>
      {back}
      <View style={styles.root}>
        <Rive
          ref={riveRef}
          url={riveUri}
          style={styles.rive}
          autoplay
          fit={Fit.Contain}
          alignment={Alignment.Center}
          stateMachineName={STATE_MACHINE}
          onPlay={onRivePlay}
          onError={(e: RNRiveError) => onRiveError(e.message ?? 'Rive error')}
        />
      </View>
    </View>
  );
}
