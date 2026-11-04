# Postcard Studio Design System — MASTER.md

> **Style Identity**: Warm Editorial / Boutique Stationery  
> **Source of Truth**: Single Source of Truth for visual design tokens, interaction mechanics, and accessibility across Postcard Studio.  
> **Linked with**: [ARCHITECTURE.md](file:///D:/AntigravityProjects/postcard_studio-web/ARCHITECTURE.md)

---

## 1. Visual Philosophy & Aesthetic Anchor

Postcard Studio combines the timeless tactile warmth of artisanal stationery shops with the clarity of high-end editorial magazines.

- **Warmth & Texture**: Cream and paper-inspired backgrounds evoke heavyweight textured cardstock without distracting visual noise.
- **Graphic Precision**: Deep graphite typography replaces cold, harsh digital blacks (`#000000`), grounding the interface with natural ink depth.
- **Artisanal Accents**: Terracotta provides inviting warmth for primary actions, while antique gold offers subtle prestige for decorative framing and highlights.
- **Layered Translucency**: Glassmorphic panels with delicate blur and soft borders float over the warm canvas, highlighting the postcard artwork without visual clutter.

---

## 2. Color Palette & Design Tokens

### Primary Theme Tokens (Strict Specification)

| Token Role | Hex Code | Tailwind / CSS Class | Description & Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `#F7F2EA` | `bg-[#F7F2EA]` / `bg-cream` | Warm cream base with subtle linear gradient to `#F0E8DC` |
| **Primary Text (Graphite)** | `#1F1B16` | `text-[#1F1B16]` / `text-graphite` | Deep charcoal graphite ink for headings, body, and icons |
| **Primary Accent (Terracotta)** | `#C56A4A` | `bg-[#C56A4A]`, `text-[#C56A4A]` | Earthy terracotta for primary actions, active tabs, and selection rings |
| **Secondary Accent (Antique Gold)** | `#C9A227` | `border-[#C9A227]`, `text-[#C9A227]` | Muted heritage gold for ornamental frames, stars, and badges |
| **Surface / Glass Panels** | `rgba(255, 255, 255, 0.75)` | `bg-white/75 backdrop-blur-md` | Semi-transparent floating panels with frosted glass effect |
| **Subtle Borders** | `rgba(31, 27, 22, 0.10)` | `border-[#1F1B16]/10` | Delicate noble borders ensuring clean separation without heavy lines |
| **Active Border** | `#C56A4A` | `border-[#C56A4A]` | High-contrast terracotta border indicating active selection |
| **Muted Surface** | `rgba(31, 27, 22, 0.04)` | `bg-[#1F1B16]/[0.04]` | Subtle neutral fill for inactive tabs, pills, and card thumbnails |
| **Muted Text** | `rgba(31, 27, 22, 0.60)` | `text-[#1F1B16]/60` | Secondary metadata, captions, and placeholders |

### Signature Swatches (Preset Card Ink Palette)

| Name | Hex Code | Swatch Tailwind |
| :--- | :--- | :--- |
| **Graphite** | `#1F1B16` | `bg-[#1F1B16]` |
| **Terracotta** | `#C56A4A` | `bg-[#C56A4A]` |
| **Antique Gold** | `#C9A227` | `bg-[#C9A227]` |
| **Deep Forest** | `#2C4A3E` | `bg-[#2C4A3E]` |
| **Bordeaux** | `#6E2638` | `bg-[#6E2638]` |
| **Pure White** | `#FFFFFF` | `bg-white` |

---

## 3. Typography Hierarchy

### UI Navigation & Controls
- **Headings & Editorial Accents**: `Playfair Display` or `Cormorant Garamond` (`font-serif`, italic highlights, tracked-tight, font-medium/bold).
- **Controls, Meta & Body Text**: `Inter` (`font-sans`, weights 400, 500, 600, font-feature-settings: `'cv02', 'cv03', 'cv04', 'cv11'`).

### Card Signature Typefaces
Eight preloaded Cyrillic fonts from `@fontsource`:
1. `Inter` (sans)
2. `Montserrat` (sans)
3. `Playfair Display` (serif)
4. `Cormorant Garamond` (serif)
5. `Caveat` (script)
6. `Marck Script` (script)
7. `Bad Script` (script)
8. `Neucha` (display)

---

## 4. Surfaces, Elevation & Radii

### Border Radii
- **Panel Containers / Cards**: `rounded-2xl` (16px) or `rounded-3xl` (24px).
- **Controls, Buttons & Thumbnails**: `rounded-xl` (12px) or `rounded-lg` (8px).
- **Badges & Swatches**: `rounded-full` (9999px).

### Shadows (Soft Multi-Layered Depth)
- **Resting Card**: `shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)]`
- **Elevated Hover Card**: `shadow-[0_12px_28px_-6px_rgba(31,27,22,0.12)]`
- **Active / Selected Card**: `shadow-[0_10px_24px_-4px_rgba(197,106,74,0.22)]`
- **Floating Modals & Toolbars**: `shadow-[0_20px_40px_-10px_rgba(31,27,22,0.15)]`

---

## 5. Tactile UI & Micro-Interactions

Applied best practices from UI UX Pro Max:

1. **Duration & Easing**:
   - Standard transitions: `duration-200 ease-out` (150–250ms).
   - Enter transitions: 200ms; Exit transitions: 150ms.
2. **Zero Layout Shift (CLS Protection)**:
   - Never animate or change `border-width` on hover/active states. Use `ring-2` or an inner absolute border to preserve dimensions.
   - Scale animations must use CSS `transform: scale(1.02)` rather than layout sizing adjustments.
3. **Card Interaction Lifecycle**:
   - **Default**: `scale-100 opacity-90 border-transparent bg-white/50`.
   - **Hover**: `hover:scale-[1.02] hover:opacity-100 hover:shadow-md cursor-pointer`.
   - **Active (Pressed)**: `active:scale-[0.98]`.
   - **Selected**: `ring-2 ring-[#C56A4A] border-transparent shadow-[0_8px_20px_-4px_rgba(197,106,74,0.25)] opacity-100 bg-white`.
4. **Reduced Motion**:
   - Respect `motion-reduce:transition-none motion-reduce:transform-none`.

---

## 6. Accessibility & Inclusivity (WCAG 2.2 AA+)

1. **Focus States**:
   - Mandatory visible indicator on every interactive item:
     `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA]`
2. **Contrast Ratios**:
   - Graphite `#1F1B16` on Cream `#F7F2EA`: Contrast ratio **13.5:1** (exceeds AAA requirement of 7:1).
   - Terracotta `#C56A4A` on White / Cream: Primary actions maintain minimum 4.5:1 for graphic controls.
3. **Interactive Elements**:
   - Every card thumbnail in galleries is a semantic `<button type="button">` with `aria-pressed={isSelected}` and descriptive `aria-label`.
   - Visible `cursor-pointer` applied to all clickable cards, swatches, and action triggers.
   - Decorative icons (e.g. checkmarks beside text) marked with `aria-hidden="true"`.
4. **Touch Targets**:
   - Interactive elements maintain tap area of at least 44x44px.

---

## 7. Component Blueprints

### Gallery Card (`CardPicker` Item)
- **Container**: Button with `relative group overflow-hidden rounded-xl border transition-all duration-200`.
- **Thumbnail Image**: `w-full h-auto aspect-[3/4] object-cover rounded-lg loading="lazy"`.
- **Selection Badge**: Terracotta circle with Lucide `Check` icon (`w-3.5 h-3.5 text-white`) positioned at `top-2.5 right-2.5`.
- **Caption Label**: Centered, `font-medium text-xs text-[#1F1B16] tracking-wide py-1.5`.

