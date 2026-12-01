export type SystemSettings = {
  popupEnabled: boolean
  popupLocation: string
  talkingWhileMutedPopup: boolean
  persistentPillEnabled: boolean
  soundEnabled: boolean
  soundVolume: number
  autoMuteEnabled: boolean
  autoMuteMinutes: number
}

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  popupEnabled: true,
  popupLocation: "top-right",
  talkingWhileMutedPopup: true,
  persistentPillEnabled: false,
  soundEnabled: true,
  soundVolume: 70,
  autoMuteEnabled: true,
  autoMuteMinutes: 5,
}

export type AppearanceSettings = {
  theme: "dark" | "light"
  // null means use the themes built in default instead of a custom accent
  accentColor: string | null
  reduceMotion: boolean
}

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  theme: "dark",
  accentColor: null,
  reduceMotion: false,
}

// the actual computed --primary for each theme, used wherever we show or apply the "auto" accent
export const THEME_PRIMARY_HEX: Record<AppearanceSettings["theme"], string> = {
  dark: "#28d6df",
  light: "#00919d",
}

export function getContrastForeground(hex: string): string {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.substring(0, 2), 16) / 255
  const g = parseInt(clean.substring(2, 4), 16) / 255
  const b = parseInt(clean.substring(4, 6), 16) / 255
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.6 ? "oklch(0.145 0 0)" : "oklch(0.985 0 0)"
}

export type KeybindsSettings = {
  hotkeysEnabled: boolean
  hotkeyMode: "toggle" | "push-to-talk"
  muteChord: string[]
  openAppChord: string[]
}

export const DEFAULT_KEYBINDS_SETTINGS: KeybindsSettings = {
  hotkeysEnabled: true,
  hotkeyMode: "toggle",
  muteChord: ["Ctrl", "Alt", "M"],
  openAppChord: ["Ctrl", "Alt", "A"],
}

export type StartupMicState = "muted" | "unmuted" | "last"

export type WindowsSettings = {
  launchAtStartup: boolean
  startupState: "tray" | "visible" | "minimized"
  startupDelay: number
  minimizeToTrayOnClose: boolean
  rememberWindowPosition: boolean
  alwaysOnTop: boolean
  startupMicState: StartupMicState
}

export const DEFAULT_WINDOWS_SETTINGS: WindowsSettings = {
  launchAtStartup: true,
  startupState: "minimized",
  startupDelay: 3,
  minimizeToTrayOnClose: true,
  rememberWindowPosition: true,
  alwaysOnTop: false,
  startupMicState: "muted",
}

export type NoiseEngineId = "off" | "rnnoise" | "deepfilternet"
export type EqPresetId = "natural" | "warm" | "crisp"

export type EqBandGains = {
  eqLowDb: number
  eqMidDb: number
  eqHighDb: number
}

export const EQ_PRESETS: Record<EqPresetId, { label: string } & EqBandGains> = {
  natural: { label: "Natural", eqLowDb: 0, eqMidDb: 0, eqHighDb: 0 },
  warm: { label: "Warm", eqLowDb: 3.5, eqMidDb: 0, eqHighDb: 2 },
  crisp: { label: "Crisp", eqLowDb: -2.5, eqMidDb: 0, eqHighDb: 3.5 },
}

export type NoiseSettings = {
  engine: NoiseEngineId
  attenLimDb: number
  postFilterBeta: number
  autoSetDefaultMic: boolean
  volumeBoostEnabled: boolean
  highPassEnabled: boolean
  eqEnabled: boolean
  eqLowDb: number
  eqMidDb: number
  eqHighDb: number
  noiseGateEnabled: boolean
  noiseGateThreshold: number
  compressorEnabled: boolean
}

export const DEFAULT_NOISE_SETTINGS: NoiseSettings = {
  engine: "rnnoise",
  attenLimDb: 100,
  postFilterBeta: 0,
  autoSetDefaultMic: true,
  volumeBoostEnabled: false,
  highPassEnabled: false,
  eqEnabled: true,
  eqLowDb: 0,
  eqMidDb: 0,
  eqHighDb: 0,
  noiseGateEnabled: false,
  noiseGateThreshold: 6,
  compressorEnabled: false,
}

export function normalizeNoiseSettings(
  raw?: (Partial<NoiseSettings> & { voiceTone?: string }) | null,
): NoiseSettings {
  if (!raw) return { ...DEFAULT_NOISE_SETTINGS }
  const hasExplicitBands =
    typeof raw.eqLowDb === "number" ||
    typeof raw.eqMidDb === "number" ||
    typeof raw.eqHighDb === "number"
  const legacyPreset =
    !hasExplicitBands && raw.voiceTone && raw.voiceTone in EQ_PRESETS
      ? EQ_PRESETS[raw.voiceTone as EqPresetId]
      : null

  const { voiceTone: _legacyTone, ...clean } = raw
  return {
    ...DEFAULT_NOISE_SETTINGS,
    ...(legacyPreset
      ? {
          eqLowDb: legacyPreset.eqLowDb,
          eqMidDb: legacyPreset.eqMidDb,
          eqHighDb: legacyPreset.eqHighDb,
        }
      : {}),
    ...clean,
  }
}

export type ProfileSnapshot = {
  systemSettings: SystemSettings
  appearanceSettings: AppearanceSettings
  keybindsSettings: KeybindsSettings
  windowsSettings: WindowsSettings
  noiseSettings: NoiseSettings
  softwareGain: number
}

export type VoxisProfile = {
  id: string
  name: string
  snapshot: ProfileSnapshot
}

export type ProfileRule = {
  id: string
  appMatch: string
  appLabel: string
  profileId: string
  enabled: boolean
}

export type ProfilesConfig = {
  profiles: VoxisProfile[]
  defaultProfileId: string | null
  activeProfileId: string | null
  rules: ProfileRule[]
  autoSwitchEnabled: boolean
}

export const DEFAULT_PROFILES_CONFIG: ProfilesConfig = {
  profiles: [],
  defaultProfileId: null,
  activeProfileId: null,
  rules: [],
  autoSwitchEnabled: true,
}