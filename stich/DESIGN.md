---
name: Stellar Focus
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#424754'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#727785'
  outline-variant: '#c2c6d6'
  surface-tint: '#005ac2'
  primary: '#0058be'
  on-primary: '#ffffff'
  primary-container: '#2170e4'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#0060ac'
  on-secondary: '#ffffff'
  secondary-container: '#64a8fe'
  on-secondary-container: '#003c70'
  tertiary: '#924700'
  on-tertiary: '#ffffff'
  tertiary-container: '#b75b00'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#d4e3ff'
  secondary-fixed-dim: '#a4c9ff'
  on-secondary-fixed: '#001c39'
  on-secondary-fixed-variant: '#004883'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb786'
  on-tertiary-fixed: '#311400'
  on-tertiary-fixed-variant: '#723600'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 48px
  gutter: 24px
  margin: 32px
---

## Brand & Style

The design system is rooted in **minimalism** and **functional clarity**, specifically tailored for high-achieving students who require a distraction-free environment. The aesthetic is "Airy Professional"—combining the precision of an enterprise SaaS tool with the approachability of a personal wellness app.

The UI leverages significant negative space to reduce cognitive load. Visual hierarchy is established through subtle tonal shifts rather than heavy borders or aggressive shadows. The overall emotional response should be one of calm, focus, and modern efficiency.

## Colors

This design system uses a high-key, restricted palette to maintain a clean and professional look.

- **Primary Blue (#3B82F6):** Used for primary actions, progress indicators, and active states. It represents energy and focus.
- **Off-White (#F8FAFC):** Used for large surface areas like sidebars and container backgrounds to provide soft contrast against the pure white page background.
- **Text Tiers:** Deep slate (#0F172A) is used for maximum legibility in body and headings, while a muted slate (#64748B) handles secondary metadata and labels.

## Typography

The design system utilizes **Inter** for its systematic, utilitarian, and modern character. The scale is designed for high legibility at small sizes (tasks and lists) while providing enough impact for data visualization and dashboard headers.

- **Headlines:** Use tighter letter spacing and heavier weights to anchor sections.
- **Body:** Generous line height (1.5x - 1.6x) is mandatory to ensure reading long task lists remains comfortable.
- **Labels:** Uppercase labels are reserved for "Overlines" or status tags to create a distinct visual rhythm from standard body text.

## Layout & Spacing

The design system follows a **12-column fluid grid** for desktop and a **4-column fluid grid** for mobile. 

- **Containers:** Content is housed in "Cards" with a default internal padding of `24px` (md).
- **Stacking:** Elements within a card (e.g., task items) use a `12px` or `16px` gap to maintain an "airy" feel.
- **Sidebar:** A fixed-width sidebar (280px) is preferred for desktop, collapsing into a bottom navigation or hamburger menu for mobile.
- **Negative Space:** Use `48px` (xl) spacing between major sections (e.g., between the top greeting and the main dashboard widgets).

## Elevation & Depth

Visual depth is achieved through **tonal layering** and **ambient shadows** rather than harsh borders.

- **Level 0 (Background):** Pure `#FFFFFF`.
- **Level 1 (Sub-surfaces):** `#F8FAFC` for sidebars and background containers.
- **Level 2 (Cards):** Pure white cards with an extremely soft shadow: `0px 4px 20px rgba(0, 0, 0, 0.03)`.
- **Level 3 (Popovers/Active):** Higher elevation with a more pronounced shadow: `0px 10px 30px rgba(0, 0, 0, 0.06)`.

Avoid using borders unless they are very low contrast (e.g., `1px solid #F1F5F9`) to separate repetitive list items.

## Shapes

The shape language is dominated by **extreme roundedness**, creating a friendly and modern workspace.

- **Buttons & Pills:** These are always fully rounded (pill-shaped) regardless of height.
- **Cards:** Use `rounded-xl` (1.5rem / 24px) to soften the layout.
- **Progress Bars:** Use fully rounded caps to match the button styling.
- **Interactive States:** Hover states for list items or navigation links should use a `0.5rem` rounded corner background.

## Components

### Buttons
- **Primary:** Pill-shaped, blue background, white text. No shadow on the button itself; use a subtle glow on hover.
- **Secondary:** Pill-shaped, light blue tint or ghost style (transparent background with blue border).

### Chips & Badges
- Used for categories (e.g., "Math", "Urgent"). These should be small, pill-shaped, with a subtle background color and a darker text color of the same hue.

### Input Fields
- Softly rounded corners (12px), background color `#F8FAFC`, and a subtle 1px border that turns blue on focus.

### Cards
- Standard containers for widgets. They must have a white background, no visible border, and the standard Level 2 shadow.

### Lists & Tasks
- Task items should have generous horizontal padding. Checkboxes are custom-styled: circular or highly rounded squares with a primary blue fill when checked.

### Progress Indicators
- Use thick, rounded lines for linear progress. Circular progress (e.g., Pomodoro timer) should use a clean, geometric path with a primary blue stroke.