import * as React from "react"
import {
  AudioDeviceSelector,
  AudioFilePreview,
  AudioPlayerButton,
  AudioPlayerDuration,
  AudioPlayerProgress,
  AudioPlayerProvider,
  AudioPlayerTime,
  AudioRecorder,
  AudioTimeline,
  AudioTransport,
  BarVisualizer,
  DictationInput,
  LiveCaptions,
  LiveWaveform,
  Matrix,
  MicSelector,
  PlaybackControls,
  RecordingIndicator,
  ScrubBarContainer,
  ScrubBarProgress,
  ScrubBarThumb,
  ScrubBarTimeLabel,
  ScrubBarTrack,
  ShimmeringText,
  SpeakerSelector,
  SpeechStatus,
  TranscriptionView,
  TranscriptViewerAudio,
  TranscriptViewerContainer,
  TranscriptViewerPlayPauseButton,
  TranscriptViewerScrubBar,
  TranscriptViewerWords,
  VoiceActivityIndicator,
  VoiceButton,
  VoiceInput,
  VoicePicker,
  VolumeControl,
  Waveform,
  wave,
} from "@kaiwen/ui/audio"
import { Orb } from "@kaiwen/ui/orb"
import { Button } from "@kaiwen/ui"
import { createDemoSpeechToText } from "@kaiwen/ui-templates"
import { silence } from "./silence.ts"

const levels = Array.from({ length: 96 }, (_, i) =>
  Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 1.13) * 0.35),
)
const speech = createDemoSpeechToText(["Move the review to Thursday afternoon."])

export const AudioPlayerExample = () => (
  <AudioPlayerProvider>
    <div className="flex w-full max-w-96 items-center gap-3">
      <AudioPlayerButton item={{ id: "intro", src: silence }} />
      <AudioPlayerProgress className="flex-1" />
      <AudioPlayerTime />/<AudioPlayerDuration />
    </div>
  </AudioPlayerProvider>
)
export const AudioTransportExample = () => (
  <AudioPlayerProvider>
    <AudioTransport />
  </AudioPlayerProvider>
)
export const WaveformExample = () => <Waveform data={levels} height={56} className="w-full max-w-md" />
export const LiveWaveformExample = () => {
  const [on, setOn] = React.useState(false)
  return (
    <div className="grid w-full max-w-md gap-2">
      <LiveWaveform active={on} height={56} />
      <Button size="sm" variant="outline" className="justify-self-start" onClick={() => setOn(!on)}>
        {on ? "Stop" : "Use microphone"}
      </Button>
    </div>
  )
}
export const BarVisualizerExample = () => (
  <BarVisualizer demo state="speaking" barCount={15} className="h-24 w-full max-w-72" />
)
export const OrbExample = () => (
  <div className="size-32">
    <Orb agentState="listening" />
  </div>
)
export const MatrixExample = () => (
  <Matrix rows={7} cols={7} frames={wave} fps={20} loop ariaLabel="Processing" />
)
export const ShimmeringTextExample = () => <ShimmeringText text="Listening to your recording" />
export function ScrubBarExample() {
  const [time, setTime] = React.useState(42)
  return (
    <ScrubBarContainer duration={180} value={time} onScrub={setTime} className="w-full max-w-96">
      <ScrubBarTimeLabel time={time} />
      <ScrubBarTrack>
        <ScrubBarProgress />
        <ScrubBarThumb />
      </ScrubBarTrack>
      <ScrubBarTimeLabel time={180} />
    </ScrubBarContainer>
  )
}
export const AudioTimelineExample = () => {
  const [t, setT] = React.useState(42)
  return <AudioTimeline duration={180} value={t} onValueChange={setT} />
}
export const PlaybackControlsExample = () => {
  const [playing, setPlaying] = React.useState(false)
  return (
    <PlaybackControls
      playing={playing}
      onPlayingChange={setPlaying}
      onPrevious={() => {}}
      onNext={() => {}}
    />
  )
}
export const VolumeControlExample = () => {
  const [v, setV] = React.useState(0.7)
  const [muted, setMuted] = React.useState(false)
  return <VolumeControl value={v} onValueChange={setV} muted={muted} onMutedChange={setMuted} />
}
export const AudioFilePreviewExample = () => (
  <AudioFilePreview name="standup.wav" duration={184} bytes={2_900_000} />
)
export const AudioRecorderExample = () => <AudioRecorder onComplete={() => {}} />
export const RecordingIndicatorExample = () => <RecordingIndicator state="recording" elapsed={73} />
export const VoiceActivityIndicatorExample = () => <VoiceActivityIndicator active />
export const VoiceButtonExample = () => {
  const [state, setState] = React.useState<"idle" | "recording">("idle")
  return (
    <VoiceButton
      label="Dictate"
      state={state}
      onPress={() => setState(state === "idle" ? "recording" : "idle")}
    />
  )
}
export const VoiceInputExample = () => {
  const [text, setText] = React.useState("")
  return (
    <div className="flex items-center gap-2 text-sm">
      <VoiceInput adapter={speech} onTranscript={setText} />
      {text || "Press to speak"}
    </div>
  )
}
export const DictationInputExample = () => {
  const [text, setText] = React.useState("")
  return <DictationInput adapter={speech} value={text} onValueChange={setText} aria-label="Note" />
}
export const SpeechStatusExample = () => <SpeechStatus state="listening" />
export const LiveCaptionsExample = () => (
  <LiveCaptions lines={["We ship on Thursday.", "Ada checks the notes."]} />
)
export const TranscriptionViewExample = () => {
  const [t, setT] = React.useState(3)
  return (
    <TranscriptionView
      currentTime={t}
      onSeek={setT}
      segments={[
        { id: "1", speaker: "Ada", text: "We ship on Thursday.", start: 0, end: 2.4 },
        { id: "2", speaker: "Deniz", text: "I will check the notes.", start: 2.4, end: 5 },
      ]}
    />
  )
}
export function TranscriptViewerExample() {
  const characters = [..."We ship on Thursday."]
  const alignment = {
    characters,
    characterStartTimesSeconds: characters.map((_, i) => i * 0.1),
    characterEndTimesSeconds: characters.map((_, i) => (i + 1) * 0.1),
  }
  return (
    <TranscriptViewerContainer audioSrc={silence} audioType="audio/wav" alignment={alignment}>
      <TranscriptViewerAudio />
      <TranscriptViewerWords />
      <div className="flex items-center gap-2">
        <TranscriptViewerPlayPauseButton />
        <TranscriptViewerScrubBar />
      </div>
    </TranscriptViewerContainer>
  )
}
export const AudioDeviceSelectorExample = () => {
  const [id, setId] = React.useState<string>()
  return <AudioDeviceSelector kind="audioinput" value={id} onValueChange={setId} />
}
export const MicSelectorExample = () => <MicSelector />
export const SpeakerSelectorExample = () => <SpeakerSelector />
export const VoicePickerExample = () => {
  const [id, setId] = React.useState("mira")
  return (
    <VoicePicker
      value={id}
      onValueChange={setId}
      voices={[
        { id: "mira", name: "Mira", description: "Calm, narration" },
        { id: "arlo", name: "Arlo", description: "Bright, conversation" },
      ]}
    />
  )
}
