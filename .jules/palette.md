# Palette's UX Journal

This journal documents critical UX and accessibility learnings from working on the VariationIQ user interface.

## 2026-07-26 - Canonical Form Accessibility & Input-Label Pairing
**Learning:** Legacy UI components and dynamically rendered forms can easily drop semantic relationships (like `htmlFor` and `id`) in React, which breaks form field focus and makes screen readers fail to associate labels with inputs.
**Action:** Always ensure that all interactive forms explicitly couple `<label>` elements with their corresponding inputs using unique `id` and `htmlFor` attributes, especially for high-importance workflows like login, forgot password, and destructive action modals.

## 2026-07-27 - Custom Segmented Toggle Controls Accessibility
**Learning:** Custom segmented toggle controls (like tab switchers and billing interval selectors) implemented using custom button styles are often missing screen reader semantics. Screen readers need a standard way to know that the buttons are part of a toggle group and which option is currently selected.
**Action:** Always wrap custom segmented button toggles in a container with role="group" and a descriptive aria-label, and set aria-pressed on each button representing its active state. This preserves native button roles and ensures compatibility with E2E tests.
