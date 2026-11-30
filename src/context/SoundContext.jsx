import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  playCue,
  setVolume as setEngineVolume,
  unlockAudio,
} from '../lib/audioEngine.js';

const STORAGE_KEY = 'elsa:sound-settings';
const DEFAULTS = {
  reveal: false,
  interaction: false,
  volume: 0.6,
  transition: 'scroll',
};

function readSettings() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      reveal: typeof saved.reveal === 'boolean' ? saved.reveal : DEFAULTS.reveal,
      interaction:
        typeof saved.interaction === 'boolean' ? saved.interaction : DEFAULTS.interaction,
      volume:
        typeof saved.volume === 'number' && Number.isFinite(saved.volume)
          ? Math.min(1, Math.max(0, saved.volume))
          : DEFAULTS.volume,
      transition:
        saved.transition === 'button' || saved.transition === 'scroll'
          ? saved.transition
          : DEFAULTS.transition,
    };
  } catch {
    return DEFAULTS;
  }
}

const SoundContext = createContext(null);

export function SoundProvider({ children }) {
  const [settings, setSettings] = useState(readSettings);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Browsers will not play audio until the first real interaction.
  useEffect(() => {
    const onGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, []);

  // CSS uses this to show only the navigation affordance for the active mode.
  useEffect(() => {
    document.documentElement.dataset.transition = settings.transition;
  }, [settings.transition]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage can be unavailable (private mode); settings still work in memory.
    }
    setEngineVolume(settings.volume);
  }, [settings]);

  const toggle = useCallback((key) => {
    unlockAudio();
    setSettings((previous) => ({ ...previous, [key]: !previous[key] }));
    playCue('click');
  }, []);

  const setVolume = useCallback((value) => {
    setSettings((previous) => ({ ...previous, volume: Number(value) }));
  }, []);

  const setTransition = useCallback((value) => {
    setSettings((previous) => ({ ...previous, transition: value }));
  }, []);

  const cue = useCallback((kind) => {
    const current = settingsRef.current;
    if (kind === 'reveal' && !current.reveal) return;
    if ((kind === 'hover' || kind === 'click') && !current.interaction) return;
    playCue(kind);
  }, []);

  const value = useMemo(
    () => ({ settings, toggle, setVolume, setTransition, cue }),
    [settings, toggle, setVolume, setTransition, cue],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const value = useContext(SoundContext);
  if (!value) throw new Error('useSound must be used inside <SoundProvider>');
  return value;
}
