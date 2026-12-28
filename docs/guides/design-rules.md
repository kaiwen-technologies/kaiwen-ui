---
order: 2
title: Design rules
description: How Kaiwen interfaces look and behave, and why.
---

Kaiwen UI is for tools that people keep open all day. The interface stays quiet so the content can be seen.

## Structure

- Separate areas with a surface shade or a one-pixel border. Do not wrap everything in cards, and never put a card inside a card.
- One primary action per area. Everything else is outline, ghost or a menu item.
- Navigation is dense; content has room. Reading width stays near 70 characters.
- Repeated things are rows or tables. Use cards only when items have an image or differ in shape.

## Color

- Neutral surfaces carry the interface. The brand color marks focus, links and selection, not decoration.
- Status colors always come with text or an icon.
- Use tokens such as `bg-surface`, `text-muted-foreground` and `border-border`. Raw colors ignore themes.

## Type and icons

- Interface text is 13 px in compact density, content 14 to 16 px. Three weights: 400, 500 and 600.
- Icons are Lucide, 14 or 16 px with a 1.6 stroke. 12 px marks a state, 18 px is for activity bars.
- Sentence case everywhere. Buttons say what happens: "Delete file", not "OK".

## Shape and depth

- Radii run from 3 to 10 px. Full rounding is for avatars and status dots.
- Only floating things have a shadow: `shadow-floating` for menus, `shadow-dialog` for dialogs.
- No gradients, glass or glow.

## Motion

- Motion explains where something came from. 70 to 190 ms covers almost everything; 240 ms is the maximum.
- Nothing moves on its own except progress and live audio.
- Reduced motion removes movement and keeps the state change.

## Density

`compact` is for desktop, `comfortable` for the web and `touch` for phones. Sizes come from `--k-*` variables, so use the `size` prop or `h-(--k-control)` instead of a fixed height.

## Checklist

1. Works with the keyboard alone, with visible focus.
2. Works in light, dark and high contrast.
3. Works in Turkish, whose words are longer, and mirrors in Arabic.
4. Has loading, empty and error states.
5. Works at 320 px width, or states its minimum size.
