"use client"

import * as React from "react"

export interface MediaDeviceState {
  devices: MediaDeviceInfo[]
  /** "prompt" means labels are hidden until the user grants access. */
  permission: "unknown" | "prompt" | "granted" | "denied" | "unsupported"
  /** Opens the browser permission prompt. Call only from a user gesture. */
  requestAccess: () => Promise<void>
}

/** Lists audio devices. Never triggers a permission prompt by itself. */
export function useMediaDevices(kind: "audioinput" | "audiooutput"): MediaDeviceState {
  const [state, setState] = React.useState<Omit<MediaDeviceState, "requestAccess">>({
    devices: [],
    permission: "unknown",
  })
  const refresh = React.useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setState({ devices: [], permission: "unsupported" })
      return
    }
    const all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === kind)
    const named = all.some((d) => d.label)
    setState((s) => ({
      devices: all.filter((d) => d.deviceId),
      permission: named ? "granted" : s.permission === "denied" ? "denied" : "prompt",
    }))
  }, [kind])
  React.useEffect(() => {
    void refresh()
    const media = navigator.mediaDevices
    media?.addEventListener?.("devicechange", refresh)
    return () => media?.removeEventListener?.("devicechange", refresh)
  }, [refresh])
  const requestAccess = React.useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
      await refresh()
    } catch {
      setState((s) => ({ ...s, permission: "denied" }))
    }
  }, [refresh])
  return { ...state, requestAccess }
}

export type RecorderState = "idle" | "requesting" | "recording" | "paused" | "error"
export interface Recording {
  blob: Blob
  /** Object URL; revoked when the next recording starts or the component unmounts. */
  url: string
  duration: number
}

/** MediaRecorder wrapper that owns the microphone only between start() and stop(). */
export function useAudioRecorder({
  deviceId,
  onComplete,
}: { deviceId?: string; onComplete?: (r: Recording) => void } = {}) {
  const [state, setState] = React.useState<RecorderState>("idle")
  const [error, setError] = React.useState<Error | null>(null)
  const [elapsed, setElapsed] = React.useState(0)
  const [stream, setStream] = React.useState<MediaStream | null>(null)
  const [recording, setRecording] = React.useState<Recording | null>(null)
  const recorder = React.useRef<MediaRecorder | null>(null)
  const clock = React.useRef({ total: 0, since: 0 })
  const session = React.useRef(0)
  const url = React.useRef<string | null>(null)
  const complete = React.useRef(onComplete)
  React.useEffect(() => {
    complete.current = onComplete
  })

  const seconds = () =>
    (clock.current.total + (clock.current.since ? performance.now() - clock.current.since : 0)) / 1000
  const release = () => {
    recorder.current?.stream.getTracks().forEach((t) => t.stop())
    recorder.current = null
    setStream(null)
  }
  const revoke = () => {
    if (url.current) URL.revokeObjectURL(url.current)
    url.current = null
  }

  React.useEffect(() => {
    if (state !== "recording") return
    const timer = setInterval(() => setElapsed(seconds()), 200)
    return () => clearInterval(timer)
  }, [state])
  React.useEffect(
    () => () => {
      session.current++
      if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop()
      recorder.current?.stream.getTracks().forEach((t) => t.stop())
      revoke()
    },
    [],
  )

  const start = async () => {
    if (state !== "idle" && state !== "error") return
    const id = ++session.current
    setState("requesting")
    setError(null)
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
        throw new Error("unsupported")
      const media = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      })
      if (id !== session.current) {
        media.getTracks().forEach((t) => t.stop())
        return
      }
      const r = new MediaRecorder(media)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      r.onstop = () => {
        if (id !== session.current) return
        const blob = new Blob(chunks, { type: r.mimeType })
        revoke()
        url.current = URL.createObjectURL(blob)
        const result = { blob, url: url.current, duration: clock.current.total / 1000 }
        setRecording(result)
        release()
        setState("idle")
        complete.current?.(result)
      }
      recorder.current = r
      clock.current = { total: 0, since: performance.now() }
      setElapsed(0)
      setRecording(null)
      setStream(media)
      r.start(250)
      setState("recording")
    } catch (e) {
      if (id !== session.current) return
      release()
      setError(e instanceof Error ? e : new Error(String(e)))
      setState("error")
    }
  }
  const settle = () => {
    clock.current = { total: seconds() * 1000, since: 0 }
    setElapsed(clock.current.total / 1000)
  }
  const pause = () => {
    if (state !== "recording") return
    recorder.current?.pause()
    settle()
    setState("paused")
  }
  const resume = () => {
    if (state !== "paused") return
    recorder.current?.resume()
    clock.current.since = performance.now()
    setState("recording")
  }
  const stop = () => {
    if (state !== "recording" && state !== "paused") return
    settle()
    recorder.current?.stop()
  }
  return { state, error, elapsed, stream, recording, start, pause, resume, stop }
}
