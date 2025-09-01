// Settings State Management
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AudioSettings {
  quality: 'low' | 'medium' | 'high' | 'lossless';
  normalization: boolean;
  crossfadeDuration: number;
  outputDevice?: string;
  equalizer: {
    enabled: boolean;
    preset: string;
    bands: number[];
  };
}

interface AppearanceSettings {
  theme: 'light' | 'dark' | 'system';
  accentColor: string;
  compactMode: boolean;
  showAnimations: boolean;
  fontSize: 'small' | 'medium' | 'large';
}

interface PrivacySettings {
  shareListeningActivity: boolean;
  allowDataCollection: boolean;
  cacheEnabled: boolean;
  offlineMode: boolean;
}

interface NotificationSettings {
  enabled: boolean;
  showNowPlaying: boolean;
  showTrackChanges: boolean;
  showSystemNotifications: boolean;
}

interface SettingsState {
  audio: AudioSettings;
  appearance: AppearanceSettings;
  privacy: PrivacySettings;
  notifications: NotificationSettings;
  premium: {
    subscriptionType: 'free' | 'premium' | 'family';
    featuresEnabled: {
      audioVisualizer: boolean;
      advancedEqualizer: boolean;
      highQualityAudio: boolean;
      customThemes: boolean;
      gestureControls: boolean;
      keyboardShortcuts: boolean;
      offlineMode: boolean;
      crossfade: boolean;
      gaplessPlayback: boolean;
      speedControl: boolean;
    };
    onboardingCompleted: boolean;
    whatsNewSeen: string; // Version number
  };
  isLoaded: boolean;
}

const initialState: SettingsState = {
  audio: {
    quality: 'high',
    normalization: true,
    crossfadeDuration: 3,
    equalizer: {
      enabled: false,
      preset: 'flat',
      bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
  appearance: {
    theme: 'system',
    accentColor: '#2196f3',
    compactMode: false,
    showAnimations: true,
    fontSize: 'medium',
  },
  privacy: {
    shareListeningActivity: false,
    allowDataCollection: true,
    cacheEnabled: true,
    offlineMode: false,
  },
  notifications: {
    enabled: true,
    showNowPlaying: true,
    showTrackChanges: false,
    showSystemNotifications: true,
  },
  premium: {
    subscriptionType: 'premium', // Default to premium for demo
    featuresEnabled: {
      audioVisualizer: true,
      advancedEqualizer: true,
      highQualityAudio: true,
      customThemes: true,
      gestureControls: true,
      keyboardShortcuts: true,
      offlineMode: true,
      crossfade: true,
      gaplessPlayback: true,
      speedControl: true,
    },
    onboardingCompleted: false,
    whatsNewSeen: '0.0.0',
  },
  isLoaded: false,
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setAudioSettings: (state, action: PayloadAction<Partial<AudioSettings>>) => {
      state.audio = { ...state.audio, ...action.payload };
    },

    setAppearanceSettings: (state, action: PayloadAction<Partial<AppearanceSettings>>) => {
      state.appearance = { ...state.appearance, ...action.payload };
    },

    setPrivacySettings: (state, action: PayloadAction<Partial<PrivacySettings>>) => {
      state.privacy = { ...state.privacy, ...action.payload };
    },

    setNotificationSettings: (state, action: PayloadAction<Partial<NotificationSettings>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },

    setEqualizerBand: (state, action: PayloadAction<{ band: number; value: number }>) => {
      const { band, value } = action.payload;
      if (band >= 0 && band < state.audio.equalizer.bands.length) {
        state.audio.equalizer.bands[band] = value;
      }
    },

    setEqualizerPreset: (state, action: PayloadAction<string>) => {
      state.audio.equalizer.preset = action.payload;
      
      // Apply preset values
      const presets: Record<string, number[]> = {
        flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        rock: [4, 3, 0, -1, 0, 1, 3, 4, 4, 4],
        pop: [2, 1, 0, 1, 3, 3, 1, 0, 1, 2],
        jazz: [3, 2, 0, 1, 2, 2, 0, 1, 2, 3],
        classical: [3, 2, 0, 0, 0, 0, 0, 1, 2, 3],
        bass: [6, 4, 2, 1, 0, 0, 0, 0, 0, 0],
        vocal: [0, 0, 0, 1, 3, 3, 2, 1, 0, 0],
      };
      
      if (presets[action.payload]) {
        state.audio.equalizer.bands = presets[action.payload];
      }
    },

    resetSettings: (state) => {
      return { ...initialState, isLoaded: true };
    },

    markAsLoaded: (state) => {
      state.isLoaded = true;
    },

    setPremiumSettings: (state, action: PayloadAction<Partial<typeof initialState.premium>>) => {
      state.premium = { ...state.premium, ...action.payload };
    },

    togglePremiumFeature: (state, action: PayloadAction<keyof typeof initialState.premium.featuresEnabled>) => {
      const feature = action.payload;
      state.premium.featuresEnabled[feature] = !state.premium.featuresEnabled[feature];
    },

    completeOnboarding: (state) => {
      state.premium.onboardingCompleted = true;
    },

    markWhatsNewSeen: (state, action: PayloadAction<string>) => {
      state.premium.whatsNewSeen = action.payload;
    },
  },
});

export const {
  setAudioSettings,
  setAppearanceSettings,
  setPrivacySettings,
  setNotificationSettings,
  setEqualizerBand,
  setEqualizerPreset,
  resetSettings,
  markAsLoaded,
  setPremiumSettings,
  togglePremiumFeature,
  completeOnboarding,
  markWhatsNewSeen,
} = settingsSlice.actions;