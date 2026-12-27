import { formatDuration, useLocale, useText } from "@kaiwen/ui-core"
import {
  FileAudioIcon,
  PauseIcon,
  PlayIcon,
  ShareIcon,
  SkipBackIcon,
  SkipForwardIcon,
  TrashIcon,
} from "lucide-react-native"
import * as React from "react"
import { FlatList, Pressable, View } from "react-native"
import { Picker } from "../mobile/forms.tsx"
import { ListItem, SwipeableRow } from "../mobile/lists.tsx"
import { AudioLevels, AudioRecorder } from "../mobile/media.tsx"
import { IconButton, NavigationHeader, SafeAreaContainer } from "../mobile/navigation.tsx"
import { Progress } from "../ui/progress.tsx"
import { Text } from "../ui/text.tsx"
import { demoRecorder, levels, transcript } from "./data.ts"
import { AudioLayout, StandardScreen } from "./layouts.tsx"

function usePlayer(duration: number) {
  const [time, setTime] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState(1)
  React.useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setTime((s) => Math.min(duration, s + 0.25 * speed)), 250)
    return () => clearInterval(t)
  }, [playing, speed, duration])
  const ended = time >= duration
  const seek = (s: number) => setTime(Math.max(0, Math.min(duration, s)))
  return {
    time,
    playing: playing && !ended,
    speed,
    setSpeed,
    seek,
    toggle: () => {
      if (ended) setTime(0)
      setPlaying(ended || !playing)
    },
  }
}
function Transport({ player: p, duration }: { player: ReturnType<typeof usePlayer>; duration: number }) {
  const x = useText()
  return (
    <>
      <View
        accessible
        role="slider"
        aria-label={x(["Position", "Konum"])}
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={Math.round(p.time)}
        aria-valuetext={formatDuration(p.time)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => p.seek(p.time + (e.nativeEvent.actionName === "increment" ? 10 : -10))}
      >
        <Progress value={(p.time / duration) * 100} />
      </View>
      <View className="flex-row justify-between">
        <Text className="text-xs tabular-nums text-muted-foreground">{formatDuration(p.time)}</Text>
        <Text className="text-xs tabular-nums text-muted-foreground">{formatDuration(duration)}</Text>
      </View>
      <View className="flex-row items-center justify-center gap-4">
        <IconButton
          icon={SkipBackIcon}
          label={x(["Back 10 seconds", "10 saniye geri"])}
          onPress={() => p.seek(p.time - 10)}
        />
        <IconButton
          icon={p.playing ? PauseIcon : PlayIcon}
          label={p.playing ? x(["Pause", "Duraklat"]) : x(["Play", "Oynat"])}
          onPress={p.toggle}
        />
        <IconButton
          icon={SkipForwardIcon}
          label={x(["Forward 10 seconds", "10 saniye ileri"])}
          onPress={() => p.seek(p.time + 10)}
        />
        <Picker
          label={x(["Speed", "Hız"])}
          value={String(p.speed)}
          onValueChange={(v) => p.setSpeed(Number(v))}
          options={["0.75", "1", "1.5", "2"].map((v) => ({ value: v, label: `${v}×` }))}
        />
      </View>
    </>
  )
}
export function AudioPlayerScreen() {
  const x = useText()
  const p = usePlayer(184)
  return (
    <AudioLayout
      title={x(["Now playing", "Şimdi çalıyor"])}
      actions={<IconButton icon={ShareIcon} label={x(["Share", "Paylaş"])} onPress={() => {}} />}
      controls={<Transport player={p} duration={184} />}
    >
      <AudioLevels levels={levels} active={p.playing} className="h-28" />
      <View className="gap-1">
        <Text role="heading" aria-level="1" className="text-center text-xl font-semibold">
          {x(["Standup recording", "Günlük toplantı kaydı"])}
        </Text>
        <Text className="text-center text-sm text-muted-foreground">Ada, Deniz, Mert</Text>
      </View>
    </AudioLayout>
  )
}
export function RecorderScreen({ createRecorder = demoRecorder }: { createRecorder?: typeof demoRecorder }) {
  const x = useText()
  const [adapter] = React.useState(createRecorder)
  const [error, setError] = React.useState("")
  const [files, setFiles] = React.useState([
    { id: "1", duration: 184 },
    { id: "2", duration: 1840 },
  ])
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      <NavigationHeader title={x(["Recorder", "Ses kaydedici"])} onBack={() => {}} />
      <FlatList
        className="flex-1"
        data={files}
        keyExtractor={(f) => f.id}
        renderItem={({ item }) => (
          <SwipeableRow
            actions={[
              {
                id: "delete",
                label: x(["Delete", "Sil"]),
                icon: TrashIcon,
                destructive: true,
                onPress: () => setFiles(files.filter((f) => f.id !== item.id)),
              },
            ]}
          >
            <ListItem
              icon={FileAudioIcon}
              title={x([`Recording ${item.id}`, `Kayıt ${item.id}`])}
              description={formatDuration(item.duration)}
              onPress={() => {}}
            />
          </SwipeableRow>
        )}
      />
      <View className="gap-2 border-t border-border p-4">
        <AudioRecorder
          adapter={adapter}
          onError={(e) => setError(e.message)}
          onComplete={(r) => {
            setError("")
            setFiles((all) => [{ id: String(all.length + 1), duration: r.duration }, ...all])
          }}
        />
        {error ? (
          <Text role="alert" className="text-sm text-destructive">
            {error}
          </Text>
        ) : (
          <Text className="text-center text-xs text-muted-foreground">
            {x([
              "Access to the microphone is requested when you start.",
              "Mikrofon izni kayda başlarken istenir.",
            ])}
          </Text>
        )}
      </View>
    </SafeAreaContainer>
  )
}
export function TranscriptionScreen() {
  const x = useText()
  const { lower } = useLocale()
  const p = usePlayer(18)
  const active = transcript.findLast((s) => s.at <= p.time)?.id
  return (
    <StandardScreen
      title={x(["Transcript", "Döküm"])}
      subtitle={lower(x(["3 passages", "3 bölüm"]))}
      scroll={false}
      footer={
        <View className="gap-3 border-t border-border p-4">
          <Transport player={p} duration={18} />
        </View>
      }
    >
      <FlatList
        data={transcript}
        keyExtractor={(s) => s.id}
        contentContainerClassName="gap-1 p-4"
        renderItem={({ item: s }) => (
          <Pressable
            role="button"
            aria-selected={s.id === active}
            onPress={() => p.seek(s.at)}
            className={s.id === active ? "gap-1 rounded-md bg-accent p-3" : "gap-1 rounded-md p-3"}
          >
            <Text className="text-xs text-muted-foreground">
              {s.speaker} {formatDuration(s.at)}
            </Text>
            <Text className="text-base leading-6">{x(s.text)}</Text>
          </Pressable>
        )}
      />
    </StandardScreen>
  )
}
