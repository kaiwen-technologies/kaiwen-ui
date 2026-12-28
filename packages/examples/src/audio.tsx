import * as React from "react"
import { MicIcon } from "lucide-react"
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
} from "@kaiwen-ui/web/audio"
import { Orb } from "@kaiwen-ui/web/orb"
import { Button, ToggleGroup, ToggleGroupItem } from "@kaiwen-ui/web"
import { createDemoSpeechToText } from "@kaiwen-ui/templates"
import { silence } from "./silence.ts"

const levels = Array.from({ length: 96 }, (_, i) =>
  Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 1.13) * 0.35),
)
const speech = createDemoSpeechToText(["Move the review to Thursday afternoon."])

export const AudioPlayerExample = () => (
  <AudioPlayerProvider>
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <AudioPlayerButton variant="outline" size="icon" item={{ id: "intro", src: silence }} />
      <AudioPlayerProgress className="flex-1" />
      <span className="text-muted-foreground flex items-center gap-1 text-xs">
        <AudioPlayerTime />/<AudioPlayerDuration />
      </span>
    </div>
  </AudioPlayerProvider>
)
export const AudioTransportExample = () => (
  <AudioPlayerProvider>
    <AudioTransport />
  </AudioPlayerProvider>
)
export const WaveformExample = () => <Waveform data={levels} height={72} />
export const LiveWaveformExample = () => {
  const [on, setOn] = React.useState(false)
  return (
    <div className="grid gap-3">
      <LiveWaveform active={on} processing={!on} height={64} />
      <Button variant="outline" className="justify-self-center" onClick={() => setOn(!on)}>
        {on ? "Stop" : "Use microphone"}
      </Button>
    </div>
  )
}
export function BarVisualizerExample() {
  const [state, setState] = React.useState<"listening" | "thinking" | "speaking">("speaking")
  return (
    <div className="grid gap-3">
      <BarVisualizer demo centerAlign state={state} barCount={15} className="h-32" />
      <ToggleGroup
        type="single"
        size="sm"
        variant="outline"
        value={state}
        onValueChange={(v) => v && setState(v as typeof state)}
        aria-label="State"
        className="justify-self-center"
      >
        <ToggleGroupItem value="listening">Listening</ToggleGroupItem>
        <ToggleGroupItem value="thinking">Thinking</ToggleGroupItem>
        <ToggleGroupItem value="speaking">Speaking</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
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
    <ScrubBarContainer duration={180} value={time} onScrub={setTime}>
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
  return (
    <VolumeControl
      className="mx-auto w-48"
      value={v}
      onValueChange={setV}
      muted={muted}
      onMutedChange={setMuted}
    />
  )
}
export const AudioFilePreviewExample = () => (
  <AudioFilePreview name="standup.wav" duration={184} bytes={2_900_000} />
)
export const AudioRecorderExample = () => <AudioRecorder onComplete={() => {}} />
export const RecordingIndicatorExample = () => (
  <div className="flex gap-8">
    <RecordingIndicator state="recording" elapsed={73} />
    <RecordingIndicator state="paused" elapsed={128} />
  </div>
)
export const VoiceActivityIndicatorExample = () => (
  <ul className="grid gap-2 text-sm">
    {["Ada", "Deniz", "Mert"].map((name, i) => (
      <li key={name} className="flex items-center gap-3">
        <VoiceActivityIndicator active={i === 0} />
        {name}
      </li>
    ))}
  </ul>
)
export const VoiceButtonExample = () => {
  const [state, setState] = React.useState<"idle" | "recording">("idle")
  return (
    <VoiceButton
      label="Dictate"
      icon={<MicIcon />}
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
  return (
    <DictationInput
      adapter={speech}
      value={text}
      onValueChange={setText}
      aria-label="Note"
      placeholder="Write, or press the microphone and speak"
      rows={4}
    />
  )
}
export const SpeechStatusExample = () => (
  <div className="grid grid-cols-[repeat(2,max-content)] gap-x-10 gap-y-3">
    {(["idle", "connecting", "listening", "thinking", "speaking", "error"] as const).map((state) => (
      <SpeechStatus key={state} state={state} />
    ))}
  </div>
)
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
        { id: "3", speaker: "Mert", text: "The build is ready tonight.", start: 5, end: 8.2 },
      ]}
    />
  )
}
export function TranscriptViewerExample() {
  const characters = [
    ..."We ship on Thursday. The notes go out in the morning, the build follows after the last check.",
  ]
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
