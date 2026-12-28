---
order: 17
title: Upstream sources
description: Where adapted components come from and how they are updated.
---

Kaiwen UI adapts components from three MIT-licensed projects: [shadcn/ui](https://github.com/shadcn-ui/ui), [ElevenLabs UI](https://github.com/elevenlabs/ui) and [React Native Reusables](https://github.com/founded-labs/react-native-reusables). `THIRD_PARTY_NOTICES.md` has the license texts. Kaiwen Technologies is not affiliated with them.

Each upstream item has a recorded decision: adapted, reimplemented, merged into another component, covered by one, or excluded with a reason. `pnpm upstream:check` compares the recorded revision with the current one and lists new, changed and removed items, missing decisions, dependency changes and license changes. It never edits component files. Changes are read, applied by hand and recorded.

Every component page links to its source.
