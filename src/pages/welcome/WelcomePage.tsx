import { useCallback, useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { getWelcomeContentTop } from '../../../shared/lib/layout/statusBarInset';
import { welcomePageStyles as styles } from './WelcomePage.styles';

type Props = {
  onStart: () => void;
};

export function WelcomePage({ onStart }: Props) {
  const contentStyle = useMemo(() => [styles.content, { paddingTop: getWelcomeContentTop() }], []);

  const handlePress = useCallback(() => {
    onStart();
  }, [onStart]);

  return (
    <View style={styles.root}>
      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <View style={contentStyle}>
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
