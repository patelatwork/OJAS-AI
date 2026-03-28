# Design System Specification: The Digital Sanctuary

## 1. Overview & Creative North Star

**Creative North Star: "The Enlightened Editorial"**
This design system moves beyond the "SaaS dashboard" aesthetic to create a digital sanctuary. We are blending the precision of high-tech AI with the soul of ancient Ayurveda. The goal is to break the rigid, boxy grid of traditional web apps in favor of a layout that feels curated, like a premium wellness journal.

We achieve this through **Intentional Asymmetry**, where large typographic headers offset smaller, floating organic containers. We prioritize "Negative Space as a Feature," treating white space not as a void, but as "Prana" (breath) for the content.

---

## 2. Colors: Tonal Depth & The "No-Line" Rule

The palette is rooted in the earth, using `primary` (#924C00) as the life force and `surface` tiers to define architecture.

### The "No-Line" Rule

**Explicit Instruction:** Designers are prohibited from using 1px solid borders to section off content.

- **How to section:** Use background shifts. Place a `surface-container-low` (#F6F3EE) element against a `surface` (#FCF9F4) background.
- **The Signature Gradient:** For primary CTAs and hero highlights, use a subtle linear gradient: `primary-container` (#E27A08) to `primary` (#924C00) at a 135° angle. This adds "soul" and dimension that flat hex codes lack.

### Surface Hierarchy & Nesting

Treat the UI as stacked sheets of handmade paper.

1.  **Base:** `surface` (#FCF9F4)
2.  **Sectioning:** `surface-container-low` (#F6F3EE)
3.  **Cards/Interaction:** `surface-container-lowest` (#FFFFFF) – This creates a natural "lift."
4.  **Glassmorphism:** For floating AI overlays or navigation bars, use `surface` at 80% opacity with a `24px` backdrop-blur.

---

## 3. Typography: The Authority of Silence

We use two distinct typefaces to bridge the gap between tradition and technology.

- **Display & Headlines:** **Manrope.** Its geometric yet soft curves provide a modern, authoritative "Editorial" feel. Use `display-lg` for daily affirmations or AI insights to command attention through scale, not weight.
- **Body & UI:** **Plus Jakarta Sans.** Chosen for its high x-height and exceptional multilingual legibility. It feels approachable and "breathable."

**Hierarchy Principle:** Always pair a `display-sm` headline with a `body-md` description using a generous `spacing-6` (2rem) gap. This vertical tension is key to the premium aesthetic.

---

## 4. Elevation & Depth: Tonal Layering

Traditional drop shadows are too "digital." We use atmospheric depth.

- **The Layering Principle:** Depth is achieved by "stacking." A `surface-container-lowest` card sitting on a `surface-container` background provides all the "lift" needed.
- **Ambient Shadows:** If a card must float (e.g., a modal or floating action), use a shadow tinted with the `on-surface` color: `box-shadow: 0 20px 40px rgba(28, 28, 25, 0.06)`.
- **The "Ghost Border" Fallback:** If accessibility requires a stroke, use `outline-variant` (#DCC1B0) at **15% opacity**. It should be felt, not seen.

---

## 5. Components: Softness & Intent

### Buttons

- **Primary:** High-pill shape (`rounded-full`). Use the Signature Gradient. No border. Text is `on-primary` (#FFFFFF).
- **Secondary:** `surface-container-highest` (#E5E2DD) background with `primary` text. This feels grounded and earthy.
- **States:** On hover, increase the `surface-tint` overlay by 8%. Never use a "glow."

### Cards & Progress Trackers

- **The No-Divider Rule:** Never use horizontal rules (`<hr>`). Separate list items or card sections using `spacing-4` (1.4rem) of vertical white space or a subtle shift from `surface-container-low` to `surface-container-high`.
- **Organic Shapes:** Use `rounded-xl` (1.5rem) for main dashboard cards. For image masks (e.g., herb photos), use asymmetric "pebble" shapes.

### Input Fields

- **Style:** Minimalist. No bottom line. Use a `surface-container` background with a `rounded-md` corner.
- **Focus:** Transition the background to `surface-container-lowest` and apply a `2px` "Ghost Border" of the `primary` color at 30% opacity.

### AI Chat Interface (Custom Component)

- **The "Vessel":** The AI input should be a floating `rounded-full` bar with a `24px` backdrop-blur and a `surface` (80% opacity) fill.
- **The Response:** AI responses should appear on `tertiary-container` (#7C9D83) to distinguish "bot" wisdom from "user" data.

---

## 6. Do’s and Don’ts

### Do:

- **Do** use asymmetrical margins. A dashboard sidebar can be wider on one side to create an "open book" feel.
- **Do** use the `tertiary` (#46654F) deep forest green for success states and wellness milestones—it’s more calming than a standard "system green."
- **Do** prioritize typography scale over color variety to show importance.

### Don’t:

- **Don’t** use pure black (#000000). Always use `on-surface` (#1C1C19) to maintain the "warm earth" feel.
- **Don’t** use hard 90-degree corners. Even the smallest component should have at least `rounded-sm` (0.25rem).
- **Don’t** crowd the interface. If you can't fit it without adding a scrollbar or a border, the information architecture needs a "pruning."

---

## 7. Spacing & Rhythm

We use a **1.4x Scale** for breathing room.

- **Standard Gap:** `3` (1rem)
- **Section Gap:** `8` (2.75rem)
- **Hero Padding:** `16` (5.5rem)

Every element must align to the `0.35rem` (1) sub-grid to ensure that despite the "organic" feel, the underlying engineering is mathematically precise.
