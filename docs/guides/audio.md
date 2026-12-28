---
order: 9
title: Audio and speech
description: Recorders, waveforms and speech without a fixed service.
---

Audio components do not call any service. You pass adapters:

```ts
import type { SpeechToTextAdapter, TextToSpeechAdapter } from "@kaiwen-ui/core"
```

An adapter starts a session, reports partial and final text and stops when asked. That way ElevenLabs, a local model or your own server works the same.

- The microphone is requested when someone presses record, never on load.
- Streams, audio contexts and animation frames are released on stop and on unmount.
- Object URLs are revoked when a recording is replaced.
- Waveforms draw on a canvas outside React rendering, so levels do not re-render the page.
- `Orb` needs `three` and `@react-three/fiber`. They are optional and only loaded through `@kaiwen-ui/web/orb`.

Keep service keys on your server and give the browser a short-lived token.
