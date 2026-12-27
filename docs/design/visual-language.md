# Visual language

The numbers behind the [design principles](../../DESIGN_PRINCIPLES.md). `packages/tokens/src/tokens.ts` is the source; this page explains the choices.

## Reference

The direction is a desktop writing app: quiet panels, small icons, thin lines, and one wide area for content. It was built from the written description in the specification. No screenshot, asset, icon or code of another product was used.

## Surfaces

Five neutral steps carry the layout: background, sidebar and toolbar, raised surface, recessed surface, selected surface. In dark mode the steps get lighter with height, because shadows are hard to see there. Text has three strengths, and each passes 4.5:1 on every surface it is used on. `contrastReport` checks the pairs, and the theme tests fail when one drops below.

## Size

|         | Compact       | Comfortable       | Touch              |
| ------- | ------------- | ----------------- | ------------------ |
| Use     | Desktop tools | Web apps          | Phones and tablets |
| Pointer | Mouse         | Mouse or trackpad | Finger             |

Density changes control height, padding, rows, icons and touch areas. It does not change the type scale of reading text, and it never hides a feature.

## Type

Inter for the interface, the platform font as a fallback, a monospaced font for code and shortcuts. The interface uses few sizes and weights. Numbers in tables, timers and counters are tabular.

## Motion

Fast for feedback, medium for panels, slow only for large surfaces. Prefer opacity and transform, which do not cause layout; panels that push content aside animate their size. Reduced motion is a setting and also follows the system.
