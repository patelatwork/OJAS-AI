# Design System Specification: The Digital Apothecary

## 1. Overview & Creative North Star

The Creative North Star for this design system is **"The Digital Apothecary."** This concept moves away from the sterile, high-tech aesthetic of typical AI and instead embraces the tactile, intentional, and grounded nature of Ayurvedic practice.

We reject the "app-in-a-box" look. Instead, we treat the UI as a series of high-end editorial layouts. We achieve this through **Intentional Asymmetry** (e.g., placing a large headline off-center against an organic leaf motif) and **Tonal Depth**. The goal is a "Personal Wellness Companion" that feels like a physical journal or a premium spa consultation—airy, warm, and deeply trustworthy.

---

## 2. Colors & Surface Philosophy

The palette is rooted in the earth, using `#E27A08` not as a loud "call to action" but as a warm, herbal glow.

### The "No-Line" Rule

**Strict Mandate:** Designers are prohibited from using 1px solid borders for sectioning. Structural boundaries must be defined solely through background color shifts.

- Use `surface-container-low` for secondary sections sitting on a `surface` background.
- Use `surface-container-highest` to draw immediate focus to a single card without a stroke.

### Surface Hierarchy & Nesting

Treat the UI as a series of nested physical layers—like fine handmade paper stacked atop one another.

- **Base:** `surface` (#fbfbe2)
- **Layer 1:** `surface-container-low` (#f5f5dc) for grouping related content.
- **Layer 2 (The Hero):** `surface-container-highest` (#e4e4cc) for the most critical user action or insight.

### The "Glass & Gradient" Rule

To elevate the "Modern" aspect, use **Glassmorphism** for floating elements (like bottom navigation or top bars).

- Apply `surface` at 80% opacity with a `20px` backdrop blur.
- **Signature Gradients:** Use a subtle linear gradient from `primary` (#924c00) to `primary-container` (#e27a08) for hero CTAs to give them a "sun-drenched" herbal quality.

---

## 3. Typography: Editorial Authority

The typography system balances the precision of modern sans-serifs with the warmth of a lifestyle magazine.

- **Display & Headlines (Plus Jakarta Sans):** These are your "Statement" pieces. Use `display-lg` (3.5rem) with generous letter-spacing to create a sense of breath. Headlines should often be paired with asymmetrical white space.
- **Body & Labels (Be Vietnam Pro):** Chosen for its exceptional legibility across English and Indic scripts (Hindi, Malayalam, Tamil).
- **The Hierarchy of Trust:** Use `title-lg` for AI responses to provide an authoritative yet approachable voice. Reserve `body-sm` only for secondary metadata to ensure the interface remains accessible for wellness seekers of all ages.

---

## 4. Elevation & Depth

We eschew traditional material shadows in favor of **Tonal Layering**.

- **The Layering Principle:** Depth is achieved by "stacking" surface tokens. A `surface-container-lowest` card placed on a `surface-container-low` background creates a natural, soft lift.
- **Ambient Shadows:** If an element must "float" (e.g., a critical notification), use a shadow with a `32px` blur, `0%` spread, and `6%` opacity using a tint of `on-surface` (#1b1d0e). It should look like a soft glow of light, not a dark drop shadow.
- **The Ghost Border:** If accessibility requires a border, use `outline-variant` (#dcc1b0) at **15% opacity**. This creates a suggestion of a container without breaking the organic flow.

---

## 5. Components

### Buttons: The Herbal Touch

- **Primary:** A pill-shaped (`full` radius) button using the Signature Gradient (Primary to Primary-Container). No border.
- **Secondary:** `surface-container-high` background with `on-surface` text. Feels integrated, not loud.
- **Tertiary:** Pure text using `primary` (#924c00) with a leaf icon prefix.

### Cards & Lists: The Infinite Flow

- **Rule:** Forbid divider lines.
- **Implementation:** Separate list items using `spacing-4` (1.4rem) of vertical white space. For complex lists, use alternating backgrounds between `surface` and `surface-container-low`.
- **Shape:** Use `xl` (3rem) or `lg` (2rem) corner radii for cards to mimic the softness of river stones.

### Input Fields: Minimalist Rituals

- **Style:** Unfilled. Use a `surface-container-lowest` background with a `Ghost Border` that becomes a 2px `primary` bottom-stroke only when focused.
- **Feedback:** Error states use `error` (#ba1a1a) text, but the container should subtly tint toward `error_container` to remain calming even during friction.

### Wellness-Specific Components

- **The "Dosha" Chip:** Pill-shaped, using `tertiary` (#496800) for Kapha, `primary` (#924c00) for Pitta, and `secondary` (#755750) for Vata.
- **Mandala Progress Loader:** A subtle, rotating mandala pattern in `outline-variant` used during AI "thought" processes to encourage mindfulness.

---

## 6. Do's & Don'ts

### Do:

- **Do** use asymmetrical layouts. Let a leaf motif bleed off the edge of the screen.
- **Do** use the `20` (7rem) spacing token for hero sections to let the design "breathe."
- **Do** ensure all Indic script rendering has a minimum line-height of 1.6x for readability.

### Don't:

- **Don't** use pure black (#000000). Always use `on-surface` (#1b1d0e) to maintain the "Earthy" feel.
- **Don't** use `none` or `sm` roundedness unless for tiny technical labels. Every primary interaction should be soft (`md` to `full`).
- **Don't** use standard "toast" notifications. Use integrated "Surface Banners" that emerge from the top using `surface-container-high` and a soft ambient shadow.
