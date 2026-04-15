import { Pressable, Text, View } from 'react-native';
import { repeaterPageStyles as styles } from './RepeaterPage.styles';

type Props = {
  onBack: () => void;
  paddingTop: number;
};

export function RepeaterBackHeader({ onBack, paddingTop }: Props) {
  return (
    <View style={[styles.backRow, { paddingTop }]}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="На головний екран"
      >
        <Text style={styles.backChevron}>‹</Text>
        <Text style={styles.backText}>На головну</Text>
      </Pressable>
    </View>
  );
}
