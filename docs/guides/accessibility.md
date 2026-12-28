---
order: 5
title: Accessibility
description: What the components do and what the app has to do.
---

The components provide roles, focus handling, keyboard patterns, visible focus, reduced motion and high contrast. Automated checks run axe on every example. They find part of the problems only; nobody has done a manual screen reader audit of the library yet.

Your app provides:

- A name for icon-only controls. `IconButton` requires `label`.
- A label for every field: `FieldLabel` with a matching `id`, or `aria-label`.
- A title for every dialog. Use `sr-only` when the design has none.
- One `main` element, headings in order, and a page title that changes with the route.
- Focus after navigation: move it to the new heading or main area.
- Captions or a transcript for audio with speech.

The mobile components keep fields above the keyboard, follow the system text size and use large touch targets. Test with VoiceOver and TalkBack on real devices.

The linter's `web` preset catches unnamed buttons, unlabeled fields, untitled dialogs, nested controls and click handlers without keyboard support. The inspector's accessibility tab runs similar checks on the live page.
