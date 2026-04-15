import { StyleSheet } from 'react-native';

export const repeaterPageStyles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
  backRow: {
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 2,
  },
  backBtnPressed: {
    opacity: 0.75,
  },
  backChevron: {
    color: '#8da0c8',
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
    marginRight: 2,
  },
  backText: {
    color: '#b8c8ec',
    fontSize: 16,
    fontWeight: '600',
  },
  root: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
  center: {
    flex: 1,
    backgroundColor: '#0b1020',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  rive: {
    flex: 1,
    width: '100%',
  },
  hint: {
    color: '#8da0c8',
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingBottom: 28,
    fontSize: 14,
  },
  error: {
    color: '#ff8a8a',
    textAlign: 'center',
    fontSize: 15,
  },
});
