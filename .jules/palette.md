# Palette's UX Journal

This journal documents critical UX and accessibility learnings from working on the VariationIQ user interface.

## 2026-07-26 - Canonical Form Accessibility & Input-Label Pairing
**Learning:** Legacy UI components and dynamically rendered forms can easily drop semantic relationships (like `htmlFor` and `id`) in React, which breaks form field focus and makes screen readers fail to associate labels with inputs.
**Action:** Always ensure that all interactive forms explicitly couple `<label>` elements with their corresponding inputs using unique `id` and `htmlFor` attributes, especially for high-importance workflows like login, forgot password, and destructive action modals.

## 2026-08-08 - Accessible Segmented Toggle & Switch Controls
**Learning:** Custom visual pill/segmented toggle buttons (such as form switcher modes or billing interval switchers) often lack semantic groupings, causing screen readers to interpret them as separate, unrelated buttons instead of grouped mutual exclusions.
**Action:** Group custom segmented buttons with container `role="group"` and `aria-label`, and use `aria-pressed` on each `<button>` to correctly communicate active toggle states without breaking custom layouts.
