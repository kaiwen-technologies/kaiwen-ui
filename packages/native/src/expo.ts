import {
  AudioModule,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type AudioRecorder,
} from "expo-audio"
import * as DocumentPicker from "expo-document-picker"
import type { PickFiles, RecorderAdapter } from "./mobile/media.tsx"

export const pickDocuments: (options?: DocumentPicker.DocumentPickerOptions) => PickFiles =
  (options) => async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
      ...options,
    })
    return result.canceled
      ? []
      : result.assets.map((a) => ({ uri: a.uri, name: a.name, size: a.size, mimeType: a.mimeType }))
  }

/** expo-audio recorder. `deniedMessage` is what the user reads when access is refused. */
export function createExpoRecorder({ deniedMessage = "Microphone access was denied" } = {}): RecorderAdapter {
  let recorder: AudioRecorder | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  const meter = (onLevel: (l: number) => void) => {
    timer = setInterval(() => {
      const status = recorder?.getStatus()
      // Metering is in dBFS; -60 dB and below reads as silence.
      if (status?.isRecording) onLevel(Math.max(0, 1 + (status.metering ?? -60) / 60))
    }, 80)
  }
  return {
    async start(onLevel) {
      const { granted } = await requestRecordingPermissionsAsync()
      if (!granted) throw new Error(deniedMessage)
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
      recorder = new AudioModule.AudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true })
      await recorder.prepareToRecordAsync()
      recorder.record()
      meter(onLevel)
    },
    pause: async () => recorder?.pause(),
    resume: async () => recorder?.record(),
    async stop() {
      clearInterval(timer)
      const active = recorder
      recorder = null
      if (!active) throw new Error("Nothing is being recorded.")
      const duration = active.getStatus().durationMillis / 1000
      await active.stop()
      await setAudioModeAsync({ allowsRecording: false })
      if (!active.uri) throw new Error("The recording could not be saved.")
      return { uri: active.uri, duration }
    },
  }
}
