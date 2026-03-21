# Design System Specification: The Ethereal Authority

## 1. Overview & Creative North Star
**Creative North Star: The Sovereign Intelligence**

This design system moves away from the sterile, bureaucratic aesthetic typically associated with government platforms. Instead, it adopts the persona of a "Sovereign Intelligence"—a high-end, digital concierge that feels authoritative yet accessible, futuristic yet grounded.

The system breaks the traditional "box-on-white" template by utilizing **intentional asymmetry** and **atmospheric depth**. We achieve a premium editorial feel by treating the interface not as a flat webpage, but as a series of translucent, illuminated layers floating within a deep, vast space. By prioritizing breathing room (whitespace) and high-contrast typography scales, we transform a complex eligibility matcher into a seamless, prestigious experience.

---

## 2. Colors & Surface Philosophy

The palette is rooted in `surface` (#0b1326), a deep, oceanic navy that provides a canvas for "intelligent" accents.

### The "No-Line" Rule
Standard 1px solid borders are strictly prohibited for sectioning. Structural boundaries must be defined exclusively through:
1.  **Tonal Shifts:** Placing a `surface_container_low` (#131b2e) element against the primary `background` (#0b1326).
2.  **Luminous Separation:** Using a subtle `primary` glow or a backdrop-blur transition to indicate the start of a new content area.

### Surface Hierarchy & Nesting
To create a sense of "Sophisticated Logic," use the Material tiers to nest information:
*   **Base Layer:** `surface` (#0b1326)
*   **Sectioning:** `surface_container` (#171f33)
*   **Interactive Cards:** `surface_container_high` (#222a3d)
*   **Active/Floating Elements:** `surface_container_highest` (#2d3449) with 60% opacity and 12px backdrop blur.

### The "Glass & Gradient" Rule
To avoid a "flat" government feel, main CTAs and Hero sections must utilize a **Signature Texture**.
*   **The Sovereign Glow:** A linear gradient from `primary` (#44d8f1) to `primary_container` (#00353d) at a 135-degree angle.
*   **Glassmorphism:** For overlays and modular eligibility cards, use `surface_variant` (#2d3449) at 40% opacity with a `blur(16px)` to allow background "data" to bleed through softly.

---

## 3. Typography: Editorial Authority

We use a high-contrast pairing of **Space Grotesk** (Geometric/High-Tech) and **Manrope** (Modern/Humanist).

*   **Display & Headlines (Space Grotesk):** These are your "Statement" tiers. Use `display-lg` (3.5rem) for hero eligibility results. The wide apertures of Space Grotesk convey a futuristic, transparent intelligence.
*   **Body & Labels (Manrope):** All functional data and fine print use Manrope. Its high legibility ensures that complex government criteria are easy to digest.
*   **The Hierarchy Rule:** Always lead with a massive headline and skip at least two levels in the scale for the sub-header (e.g., `headline-lg` followed by `body-md`). This "gap" creates the premium editorial look found in high-end journals.

---

## 4. Elevation & Depth: Tonal Layering

Traditional drop shadows are too "heavy" for this system. We use **Ambient Illumination**.

*   **The Layering Principle:** Depth is achieved by stacking. A `surface_container_lowest` (#060e20) card placed on a `surface_container` (#171f33) creates a "recessed" look, perfect for input areas.
*   **Ambient Shadows:** For floating glass panels, use a shadow with a 40px blur, 0% spread, and 8% opacity of `primary` (#44d8f1). This mimics the soft glow of a screen rather than a physical shadow.
*   **The "Ghost Border" Fallback:** If a container requires definition against a similar tone, use a `1px` border of `outline_variant` (#454652) at **15% opacity**. It should be felt, not seen.

---

## 5. Components

### Modern Form Controls
*   **The Logic Slider:** Use `primary` (#44d8f1) for the track and `primary_fixed` (#a1efff) for the handle. The handle should have a subtle 4px `primary` glow on hover.
*   **Toggle Chips (Pills):** Use `surface_container_high` for unselected states. Upon selection, animate a transition to `primary` with `on_primary` text. Use `rounded-full` (9999px) for all chips.
*   **Input Fields:** Ghost-style inputs only. No background fill, just a `3.5` (1.2rem) bottom-padding with an `outline_variant` bottom-border at 20% opacity. Upon focus, the border slides in from the center using the `primary` color.

### Layered Glassmorphic Cards
*   Cards used for "Scheme Recommendations" should not have a solid background. 
*   **Style:** `surface_container_highest` at 50% alpha, `backdrop-filter: blur(20px)`, `rounded-xl` (1.5rem).
*   **Interaction:** On hover, the card should lift (`translateY(-4px)`) and the ghost-border opacity should increase from 10% to 30%.

### Lists & Eligibility Criteria
*   **Zero Dividers:** Never use horizontal lines to separate list items. 
*   **Spacing as Structure:** Use `spacing-5` (1.7rem) between list items. Use a `surface_container_low` background on even-numbered rows to create a "Zebra" rhythm that feels like an integrated app interface rather than a document.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use `20` (7rem) and `24` (8.5rem) spacing for top/bottom section margins to create an elite, spacious feel.
*   **Do** use `soft cyan` (#44d8f1) glows for "Success" states instead of harsh greens.
*   **Do** lean into asymmetry. A result card that is slightly offset from the header creates a bespoke, custom-coded feel.

### Don't:
*   **Don't** use 100% black (#000000). Always use `surface_container_lowest` (#060e20) for the deepest shadows.
*   **Don't** use "Alert Red" for errors unless critical. Use `error` (#ffb4ab) at a low opacity for a "soft warning" that doesn't cause panic.
*   **Don't** use sharp corners. This system lives in the `md` (0.75rem) to `xl` (1.5rem) range to maintain a "trustworthy and approachable" persona.

---

## 7. Extracted Tokens

**Color Palette:**
- background: `#0b1326`
- error: `#ffb4ab`
- error_container: `#93000a`
- inverse_on_surface: `#283044`
- inverse_primary: `#006876`
- inverse_surface: `#dae2fd`
- on_background: `#dae2fd`
- on_error: `#690005`
- on_error_container: `#ffdad6`
- on_primary: `#00363e`
- on_primary_container: `#00a7bc`
- on_primary_fixed: `#001f25`
- on_primary_fixed_variant: `#004e59`
- on_secondary: `#263238`
- on_secondary_container: `#aab7bf`
- on_secondary_fixed: `#111d23`
- on_secondary_fixed_variant: `#3c494f`
- on_surface: `#dae2fd`
- on_surface_variant: `#c6c5d4`
- on_tertiary: `#1f3436`
- on_tertiary_container: `#869c9e`
- on_tertiary_fixed: `#091f21`
- on_tertiary_fixed_variant: `#364a4d`
- outline: `#908f9d`
- outline_variant: `#454652`
- primary: `#44d8f1`
- primary_container: `#00353d`
- primary_fixed: `#a1efff`
- primary_fixed_dim: `#44d8f1`
- secondary: `#bbc8d0`
- secondary_container: `#3c494f`
- secondary_fixed: `#d7e4ec`
- secondary_fixed_dim: `#bbc8d0`
- surface: `#0b1326`
- surface_bright: `#31394d`
- surface_container: `#171f33`
- surface_container_high: `#222a3d`
- surface_container_highest: `#2d3449`
- surface_container_low: `#131b2e`
- surface_container_lowest: `#060e20`
- surface_dim: `#0b1326`
- surface_tint: `#44d8f1`
- surface_variant: `#2d3449`
- tertiary: `#b4cbce`
- tertiary_container: `#1f3336`
- tertiary_fixed: `#d0e7ea`
- tertiary_fixed_dim: `#b4cbce`

**Typography:**
- Font: `SPACE_GROTESK`
- Headline Font: `SPACE_GROTESK`
- Body Font: `MANROPE`
- Label Font: `MANROPE`
