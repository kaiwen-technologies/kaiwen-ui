import type { ComponentType } from "react"
import {
  HomeScreen,
  DashboardScreen,
  SearchScreen,
  NotificationsScreen,
  ActivityFeedScreen,
  OfflineScreen,
} from "./home.tsx"
import { LoginScreen, RegisterScreen, OnboardingScreen, ProfileScreen, SettingsScreen } from "./account.tsx"
import { ChatScreen, VoiceChatScreen, AgentMonitorScreen } from "./chat.tsx"
import { RecorderScreen, AudioPlayerScreen, TranscriptionScreen } from "./audio.tsx"
import { TaskManagerScreen, NotesScreen, FileBrowserScreen, CalendarScreen } from "./productivity.tsx"
import type { MobileTemplateId } from "./catalog.ts"

export * from "./catalog.ts"
export { demoRecorder, demoSpeech, levels } from "./data.ts"
export * from "./layouts.tsx"
export * from "./home.tsx"
export * from "./account.tsx"
export * from "./chat.tsx"
export * from "./audio.tsx"
export * from "./productivity.tsx"
export const screens: Record<MobileTemplateId, ComponentType> = {
  "mobile-home": HomeScreen,
  "mobile-dashboard": DashboardScreen,
  "mobile-login": LoginScreen,
  "mobile-register": RegisterScreen,
  "mobile-onboarding": OnboardingScreen,
  "mobile-profile": ProfileScreen,
  "mobile-settings": SettingsScreen,
  "mobile-search": SearchScreen,
  "mobile-notifications": NotificationsScreen,
  "mobile-chat": ChatScreen,
  "mobile-voice-chat": VoiceChatScreen,
  "mobile-recorder": RecorderScreen,
  "mobile-audio-player": AudioPlayerScreen,
  "mobile-transcription": TranscriptionScreen,
  "mobile-agent-monitor": AgentMonitorScreen,
  "mobile-task-manager": TaskManagerScreen,
  "mobile-notes": NotesScreen,
  "mobile-file-browser": FileBrowserScreen,
  "mobile-calendar": CalendarScreen,
  "mobile-activity-feed": ActivityFeedScreen,
  "mobile-offline": OfflineScreen,
}
