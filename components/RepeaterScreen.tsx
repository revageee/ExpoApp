import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Asset } from 'expo-asset';
import {
  Audio,
  InterruptionModeAndroid,
  InterruptionModeIOS,
  type AVPlaybackStatus,
  type AVPlaybackStatusSuccess,
} from 'expo-av';
import Rive, { Alignment, Direction, Fit, LoopMode, type RiveRef } from 'rive-react-native';

const RIVE_ASSET = Asset.fromModule(require('../assets/wave-hear-talk.riv'));
const STATE_MACHINE = 'State Machine 1';

const LOUD_DB = -38;
const QUIET_DB = -48;
const SILENCE_MS = 1000;
const MIN_SPEECH_MS = 450;
/** Chipmunk: rate without pitch correction (expo-av has no separate pitch DSP offline). */
const PLAYBACK_RATE = 1.42;

type Phase = 'idle' | 'listen' | 'talk';

const HEADER_TOP =
  Platform.OS === 'android'
    ? (RNStatusBar.currentHeight ?? 0) + 8
    : Platform.OS === 'ios'
      ? 48
      : 12;

type Props = {
  onBack?: () => void;
};

export default function RepeaterScreen({ onBack }: Props) {
  const riveRef = useRef<RiveRef>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const armRecordingRef = useRef<() => Promise<void>>(async () => {});

  const phaseRef = useRef<Phase>('idle');
  const lastLoudAtRef = useRef<number>(0);
  const speechStartedAtRef = useRef<number>(0);
  const committingRef = useRef(false);
  const playingRef = useRef(false);
  const mountedRef = useRef(true);

  const [riveUri, setRiveUri] = useState<string | null>(null);
  const [perm, setPerm] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [error, setError] = useState<string | null>(null);

  const syncRive = useCallback((next: Phase) => {
    if (phaseRef.current === next) return;
    phaseRef.current = next;
    const r = riveRef.current;
    if (!r) return;
    r.setInputState(STATE_MACHINE, 'Hear', next === 'listen');
    r.setInputState(STATE_MACHINE, 'Talk', next === 'talk');
    r.play('', LoopMode.Auto, Direction.Auto, true);
  }, []);

  const setRecordingAudioMode = useCallback(async () => {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  }, []);

  const setPlaybackAudioMode = useCallback(async () => {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      interruptionModeIOS: InterruptionModeIOS.DuckOthers,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  }, []);

  const stopRecordingInstance = useCallback(async (rec: Audio.Recording): Promise<string | null> => {
    if (recordingRef.current === rec) {
      recordingRef.current = null;
    }
    try {
      // expo-av: final getStatusAsync() after unload does not include `uri` on the status object.
      // The file path remains on the instance until GC — use getURI().
      await rec.stopAndUnloadAsync();
      return rec.getURI() ?? null;
    } catch {
      return null;
    }
  }, []);

  const armRecording = useCallback(async () => {
    if (!mountedRef.current || playingRef.current) return;
    await setRecordingAudioMode();
    if (recordingRef.current) return;

    const rec = new Audio.Recording();
    recordingRef.current = rec;
    try {
      await rec.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });

      rec.setOnRecordingStatusUpdate((status) => {
        if (recordingRef.current !== rec) return;
        if (!mountedRef.current || playingRef.current || committingRef.current) return;
        if (!status.isRecording || status.metering == null) return;

        const now = Date.now();
        const db = status.metering;

        if (db > LOUD_DB) {
          lastLoudAtRef.current = now;
          if (phaseRef.current !== 'listen') {
            speechStartedAtRef.current = now;
            syncRive('listen');
          }
          return;
        }

        if (phaseRef.current === 'listen' && db < QUIET_DB) {
          if (now - lastLoudAtRef.current < SILENCE_MS) return;
          if (committingRef.current) return;
          committingRef.current = true;
          const speechMs = now - speechStartedAtRef.current;

          void (async () => {
            try {
              if (speechMs < MIN_SPEECH_MS) {
                syncRive('idle');
                await stopRecordingInstance(rec);
                await armRecordingRef.current();
              } else {
                playingRef.current = true;
                syncRive('idle');
                const uri = await stopRecordingInstance(rec);
                if (!uri || !mountedRef.current) {
                  playingRef.current = false;
                  await armRecordingRef.current();
                  return;
                }

                await setPlaybackAudioMode();
                syncRive('talk');

                let playbackDone = false;
                const finishPlaybackCycle = async (s: Audio.Sound) => {
                  if (playbackDone) return;
                  playbackDone = true;
                  try {
                    s.setOnPlaybackStatusUpdate(null);
                    await s.unloadAsync();
                  } catch {
                    /* ignore */
                  }
                  soundRef.current = null;
                  if (!mountedRef.current) return;
                  syncRive('idle');
                  playingRef.current = false;
                  await setRecordingAudioMode();
                  await armRecordingRef.current();
                };

                const { sound } = await Audio.Sound.createAsync(
                  { uri },
                  { shouldPlay: false, isLooping: false },
                  (playbackStatus: AVPlaybackStatus) => {
                    if (!playbackStatus.isLoaded) return;
                    const st = playbackStatus as AVPlaybackStatusSuccess;
                    const nearEnd =
                      typeof st.durationMillis === 'number' &&
                      st.durationMillis > 0 &&
                      typeof st.positionMillis === 'number' &&
                      st.positionMillis >= st.durationMillis - 120;
                    const finished = st.didJustFinish || (!st.isPlaying && nearEnd && (st.positionMillis ?? 0) > 0);
                    if (!finished) return;
                    void finishPlaybackCycle(sound);
                  },
                  true
                );
                soundRef.current = sound;
                await sound.setRateAsync(PLAYBACK_RATE, false);
                await sound.playAsync();
              }
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Audio error');
              syncRive('idle');
              playingRef.current = false;
              await stopRecordingInstance(rec);
              await armRecordingRef.current();
            } finally {
              committingRef.current = false;
            }
          })();
        }
      });

      await rec.startAsync();
    } catch (e) {
      recordingRef.current = null;
      setError(e instanceof Error ? e.message : 'Recording failed');
    }
  }, [setRecordingAudioMode, setPlaybackAudioMode, stopRecordingInstance, syncRive]);

  useEffect(() => {
    armRecordingRef.current = armRecording;
  }, [armRecording]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    (async () => {
      try {
        await RIVE_ASSET.downloadAsync();
        if (!cancelled) setRiveUri(RIVE_ASSET.localUri ?? RIVE_ASSET.uri);
      } catch {
        if (!cancelled) setError('Не вдалося завантажити Rive-файл з бандла.');
      }
    })();

    return () => {
      cancelled = true;
      mountedRef.current = false;
      void (async () => {
        const s = soundRef.current;
        soundRef.current = null;
        if (s) {
          try {
            await s.unloadAsync();
          } catch {
            /* ignore */
          }
        }
        const r = recordingRef.current;
        recordingRef.current = null;
        if (r) {
          try {
            await r.stopAndUnloadAsync();
          } catch {
            /* ignore */
          }
        }
      })();
    };
  }, []);

  useEffect(() => {
    if (!riveUri) return;
    let cancelled = false;

    (async () => {
      const { status } = await Audio.requestPermissionsAsync();
      if (cancelled) return;
      if (status !== 'granted') {
        setPerm('denied');
        return;
      }
      setPerm('granted');
      await setRecordingAudioMode();
      await armRecordingRef.current();
    })();

    return () => {
      cancelled = true;
    };
  }, [riveUri, setRecordingAudioMode]);

  const onRivePlay = useCallback(
    (_name: string, isStateMachine: boolean) => {
      if (!isStateMachine) return;
      syncRive(phaseRef.current);
    },
    [syncRive]
  );

  const backHeader =
    onBack != null ? (
      <View style={[styles.backRow, { paddingTop: HEADER_TOP }]}>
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
    ) : null;

  if (error) {
    return (
      <View style={styles.shell}>
        {backHeader}
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
        </View>
      </View>
    );
  }

  if (!riveUri || perm === 'unknown') {
    return (
      <View style={styles.shell}>
        {backHeader}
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
        {backHeader}
        <View style={styles.center}>
          <Text style={styles.error}>Потрібен дозвіл на мікрофон. Увімкни його в налаштуваннях системи.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.shell}>
      {backHeader}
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
          onError={(e) => setError(e.message ?? 'Rive error')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
