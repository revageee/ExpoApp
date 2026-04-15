import { useCallback } from 'react';
import {
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Props = {
  onStart: () => void;
};

const TOP =
  Platform.OS === 'android'
    ? (RNStatusBar.currentHeight ?? 0) + 20
    : Platform.OS === 'ios'
      ? 56
      : 24;

export default function WelcomeScreen({ onStart }: Props) {
  const handlePress = useCallback(() => {
    onStart();
  }, [onStart]);

  return (
    <View style={styles.root}>
      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <View style={[styles.content, { paddingTop: TOP }]}>
        <Text style={styles.kicker}>Говори — слухає — повторює</Text>
        <Text style={styles.title}>Повторялка</Text>
        <Text style={styles.subtitle}>
          Як Talking Tom: один екран, без кнопок під час розмови — лише персонаж і твій голос.
        </Text>

        <View style={styles.list}>
          <View style={styles.row}>
            <View style={styles.dot} />
            <Text style={styles.rowText}>Мікрофон увімкнеться після натискання «Почати»</Text>
          </View>
          <View style={styles.row}>
            <View style={styles.dot} />
            <Text style={styles.rowText}>Запис і тиша визначаються автоматично</Text>
          </View>
          <View style={styles.row}>
            <View style={styles.dot} />
            <Text style={styles.rowText}>Відповідь трохи вищим голосом — локально, без серверів</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          accessibilityRole="button"
          accessibilityLabel="Почати"
        >
          <Text style={styles.ctaText}>Почати</Text>
        </Pressable>
        <Text style={styles.note}>Потрібен dev build (не Expo Go) через Rive.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  glow: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.22,
  },
  glowTop: {
    top: -80,
    right: -100,
    backgroundColor: '#4f7cff',
  },
  glowBottom: {
    bottom: -120,
    left: -80,
    backgroundColor: '#7c5cff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
  },
  kicker: {
    color: '#7d9fe8',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  title: {
    color: '#f2f5ff',
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: 44,
    marginBottom: 14,
  },
  subtitle: {
    color: '#9aa8c9',
    fontSize: 17,
    lineHeight: 24,
    marginBottom: 36,
  },
  list: {
    gap: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#5b8dff',
    marginTop: 7,
  },
  rowText: {
    flex: 1,
    color: '#b8c4e6',
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 28,
    paddingBottom: Platform.OS === 'ios' ? 36 : 28,
    paddingTop: 8,
    gap: 14,
  },
  cta: {
    backgroundColor: '#4f7cff',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f7cff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 8,
  },
  ctaPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  ctaText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  note: {
    color: '#5c6a8c',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
});
