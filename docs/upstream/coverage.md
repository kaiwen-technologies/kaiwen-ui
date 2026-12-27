# Upstream coverage

Written by `scripts/upstream/inventory.mjs`. Do not edit.

- **shadcn**: [shadcn-ui/ui](https://github.com/shadcn-ui/ui/tree/7d685c2bd1f478c9227ccf762c5724d98d15bbcd) at `7d685c2bd1` (2026-12-25), MIT
- **elevenlabs**: [elevenlabs/ui](https://github.com/elevenlabs/ui/tree/ab51fc716103525ec3746b4ec70cd868aae3a34c) at `ab51fc7161` (2026-12-11), MIT
- **rnr**: [founded-labs/react-native-reusables](https://github.com/founded-labs/react-native-reusables/tree/7df9e76c65c6f866a0865aa2697635c162d3484f) at `7df9e76c65` (2026-11-17), MIT

| Source | Kind | Found | adapted | reimplemented | merged | covered | excluded | missing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shadcn | component | 64 | 64 |  |  |  |  |  |
| shadcn | block | 27 |  |  |  | 27 |  |  |
| elevenlabs | component | 17 | 10 | 6 | 1 |  |  |  |
| elevenlabs | block | 11 |  |  |  | 8 | 3 |  |
| elevenlabs | hook | 5 | 1 |  | 1 | 1 | 2 |  |
| rnr | component | 32 | 32 |  |  |  |  |  |
| rnr | block | 8 |  |  |  | 7 | 1 |  |

"Adapted" keeps the upstream structure with Kaiwen tokens. "Reimplemented" has the same purpose with new code. "Merged" and "covered" point to the local item that does the job. ElevenLabs items that are plain shadcn components are counted once, under shadcn.

| Item | Status | Here | Note |
| --- | --- | --- | --- |
| elevenlabs/block/music-player-01 | covered | template/audio-player |  |
| elevenlabs/block/music-player-02 | covered | template/audio-player |  |
| elevenlabs/block/pong-01 | excluded |  | A game that demonstrates the matrix component. |
| elevenlabs/block/realtime-transcriber-01 | covered | template/speech-to-text-studio |  |
| elevenlabs/block/speaker-01 | covered | audio-playback-panel |  |
| elevenlabs/block/transcriber-01 | covered | template/transcription-studio |  |
| elevenlabs/block/voice-chat-01 | covered | template/voice-chat |  |
| elevenlabs/block/voice-chat-02 | covered | template/voice-chat |  |
| elevenlabs/block/voice-chat-03 | covered | template/voice-agent |  |
| elevenlabs/block/voice-form-01 | excluded |  | Depends on a provider-specific server action. |
| elevenlabs/block/voice-nav-01 | excluded |  | Depends on a provider-specific server action. |
| elevenlabs/component/audio-player | adapted | audio-player |  |
| elevenlabs/component/bar-visualizer | adapted | bar-visualizer |  |
| elevenlabs/component/conversation | reimplemented | conversation |  |
| elevenlabs/component/conversation-bar | reimplemented | prompt-composer, voice-input | Split into provider-free parts. Upstream requires an ElevenLabs agent. |
| elevenlabs/component/live-waveform | adapted | live-waveform |  |
| elevenlabs/component/matrix | adapted | matrix |  |
| elevenlabs/component/message | merged | message, bubble, chat-message | Same concept as the shadcn message and bubble components, which are used instead. |
| elevenlabs/component/mic-selector | reimplemented | mic-selector, audio-device-selector |  |
| elevenlabs/component/orb | adapted | orb |  |
| elevenlabs/component/response | adapted | response |  |
| elevenlabs/component/scrub-bar | adapted | scrub-bar |  |
| elevenlabs/component/shimmering-text | reimplemented | shimmering-text | CSS animation instead of the motion library. |
| elevenlabs/component/speech-input | reimplemented | voice-input, dictation-input | Works with any SpeechToTextAdapter. |
| elevenlabs/component/transcript-viewer | adapted | transcript-viewer |  |
| elevenlabs/component/voice-button | adapted | voice-button |  |
| elevenlabs/component/voice-picker | reimplemented | voice-picker | Takes provider-neutral voice data. |
| elevenlabs/component/waveform | adapted | waveform |  |
| elevenlabs/hook/use-debounce | excluded |  | Generic helper that no component needs. |
| elevenlabs/hook/use-mobile | merged | use-is-mobile | Identical to the shadcn hook. |
| elevenlabs/hook/use-previous | excluded |  | Generic helper that no component needs. |
| elevenlabs/hook/use-scribe | covered | use-speech-to-text | Bound to one provider. SpeechToTextAdapter and useSpeechToText replace it. |
| elevenlabs/hook/use-transcript-viewer | adapted | transcript-viewer |  |
| rnr/block/clerk | excluded |  | Variants bound to the Clerk service. |
| rnr/block/forgot-password-form | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/block/reset-password-form | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/block/sign-in-form | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/block/sign-up-form | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/block/social-connections | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/block/user-menu | covered | native/template/mobile-profile |  |
| rnr/block/verify-email-form | covered | native/template/mobile-login, native/template/mobile-register | Form states of the mobile sign-in and sign-up templates. |
| rnr/component/accordion | adapted | native/accordion |  |
| rnr/component/alert | adapted | native/alert |  |
| rnr/component/alert-dialog | adapted | native/alert-dialog |  |
| rnr/component/aspect-ratio | adapted | native/aspect-ratio |  |
| rnr/component/avatar | adapted | native/avatar |  |
| rnr/component/badge | adapted | native/badge |  |
| rnr/component/button | adapted | native/button |  |
| rnr/component/card | adapted | native/card |  |
| rnr/component/checkbox | adapted | native/checkbox |  |
| rnr/component/collapsible | adapted | native/collapsible |  |
| rnr/component/context-menu | adapted | native/context-menu |  |
| rnr/component/dialog | adapted | native/dialog |  |
| rnr/component/dropdown-menu | adapted | native/dropdown-menu |  |
| rnr/component/hover-card | adapted | native/hover-card |  |
| rnr/component/icon | adapted | native/icon |  |
| rnr/component/input | adapted | native/input |  |
| rnr/component/label | adapted | native/label |  |
| rnr/component/menubar | adapted | native/menubar |  |
| rnr/component/native-only-animated-view | adapted | native/native-only-animated-view |  |
| rnr/component/popover | adapted | native/popover |  |
| rnr/component/progress | adapted | native/progress |  |
| rnr/component/radio-group | adapted | native/radio-group |  |
| rnr/component/select | adapted | native/select |  |
| rnr/component/separator | adapted | native/separator |  |
| rnr/component/skeleton | adapted | native/skeleton |  |
| rnr/component/switch | adapted | native/switch |  |
| rnr/component/tabs | adapted | native/tabs |  |
| rnr/component/text | adapted | native/text |  |
| rnr/component/textarea | adapted | native/textarea |  |
| rnr/component/toggle | adapted | native/toggle |  |
| rnr/component/toggle-group | adapted | native/toggle-group |  |
| rnr/component/tooltip | adapted | native/tooltip |  |
| shadcn/block/dashboard-01 | covered | template/admin-dashboard |  |
| shadcn/block/login-01 | covered | template/sign-in |  |
| shadcn/block/login-02 | covered | template/sign-in |  |
| shadcn/block/login-03 | covered | template/sign-in |  |
| shadcn/block/login-04 | covered | template/sign-in |  |
| shadcn/block/login-05 | covered | template/magic-link |  |
| shadcn/block/sidebar-01 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-02 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-03 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-04 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-05 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-06 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-07 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-08 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-09 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-10 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-11 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-12 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-13 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-14 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-15 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/sidebar-16 | covered | application-sidebar, collapsible-sidebar, multi-level-navigation | The sixteen sidebar examples are covered by configurable navigation blocks. |
| shadcn/block/signup-01 | covered | template/sign-up |  |
| shadcn/block/signup-02 | covered | template/sign-up |  |
| shadcn/block/signup-03 | covered | template/sign-up |  |
| shadcn/block/signup-04 | covered | template/sign-up |  |
| shadcn/block/signup-05 | covered | template/sign-up |  |
| shadcn/component/accordion | adapted | accordion |  |
| shadcn/component/alert | adapted | alert |  |
| shadcn/component/alert-dialog | adapted | alert-dialog |  |
| shadcn/component/aspect-ratio | adapted | aspect-ratio |  |
| shadcn/component/attachment | adapted | attachment |  |
| shadcn/component/avatar | adapted | avatar |  |
| shadcn/component/badge | adapted | badge |  |
| shadcn/component/breadcrumb | adapted | breadcrumb |  |
| shadcn/component/bubble | adapted | bubble |  |
| shadcn/component/button | adapted | button |  |
| shadcn/component/button-group | adapted | button-group |  |
| shadcn/component/calendar | adapted | calendar |  |
| shadcn/component/card | adapted | card |  |
| shadcn/component/carousel | adapted | carousel |  |
| shadcn/component/chart | adapted | chart |  |
| shadcn/component/checkbox | adapted | checkbox |  |
| shadcn/component/code-block | adapted | code-block |  |
| shadcn/component/collapsible | adapted | collapsible |  |
| shadcn/component/combobox | adapted | combobox |  |
| shadcn/component/command | adapted | command |  |
| shadcn/component/context-menu | adapted | context-menu |  |
| shadcn/component/dialog | adapted | dialog |  |
| shadcn/component/direction | adapted | direction |  |
| shadcn/component/drawer | adapted | drawer |  |
| shadcn/component/dropdown-menu | adapted | dropdown-menu |  |
| shadcn/component/empty | adapted | empty |  |
| shadcn/component/field | adapted | field |  |
| shadcn/component/form | adapted | form |  |
| shadcn/component/hover-card | adapted | hover-card |  |
| shadcn/component/input | adapted | input |  |
| shadcn/component/input-group | adapted | input-group |  |
| shadcn/component/input-otp | adapted | input-otp |  |
| shadcn/component/item | adapted | item |  |
| shadcn/component/kbd | adapted | kbd |  |
| shadcn/component/label | adapted | label |  |
| shadcn/component/marker | adapted | marker |  |
| shadcn/component/menubar | adapted | menubar |  |
| shadcn/component/message | adapted | message |  |
| shadcn/component/message-scroller | adapted | message-scroller |  |
| shadcn/component/native-select | adapted | native-select |  |
| shadcn/component/navigation-menu | adapted | navigation-menu |  |
| shadcn/component/pagination | adapted | pagination |  |
| shadcn/component/popover | adapted | popover |  |
| shadcn/component/progress | adapted | progress |  |
| shadcn/component/questionnaire | adapted | questionnaire |  |
| shadcn/component/radio-group | adapted | radio-group |  |
| shadcn/component/resizable | adapted | resizable |  |
| shadcn/component/scroll-area | adapted | scroll-area |  |
| shadcn/component/select | adapted | select |  |
| shadcn/component/separator | adapted | separator |  |
| shadcn/component/sheet | adapted | sheet |  |
| shadcn/component/sidebar | adapted | sidebar |  |
| shadcn/component/skeleton | adapted | skeleton |  |
| shadcn/component/slider | adapted | slider |  |
| shadcn/component/sonner | adapted | sonner |  |
| shadcn/component/spinner | adapted | spinner |  |
| shadcn/component/switch | adapted | switch |  |
| shadcn/component/table | adapted | table |  |
| shadcn/component/tabs | adapted | tabs |  |
| shadcn/component/textarea | adapted | textarea |  |
| shadcn/component/toggle | adapted | toggle |  |
| shadcn/component/toggle-group | adapted | toggle-group |  |
| shadcn/component/tooltip | adapted | tooltip |  |
| shadcn/component/trace | adapted | trace |  |
