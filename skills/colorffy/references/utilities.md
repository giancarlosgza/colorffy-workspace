# Colorffy CSS Utilities Reference

Complete reference for utility classes in @colorffy/css.

## Table of Contents

- [Colors](#colors)
- [Spacing](#spacing)
- [Display](#display)
- [Typography](#typography)
- [Backgrounds](#backgrounds)
- [Borders](#borders)
- [Shadows](#shadows)
- [Filters](#filters)
- [Position](#position)
- [Sizing](#sizing)
- [Visibility](#visibility)
- [Transforms](#transforms)
- [Cursors](#cursors)
- [Opacity](#opacity)
- [Transitions](#transitions)

## Colors

### Text Colors

**Pattern:** `text-{color}` where color is `primary`, `secondary`, `accent`, `success`, `warning`, `danger`, `info`, `dark`, `muted`, `light`, `white`

```html
<p class="text-primary">Primary text</p>
<p class="text-success">Success text</p>
<p class="text-muted">Muted text</p>
```

**Related patterns:**
- `text-{color}-emphasis` - the color's `--cffy-on-{color}-container` tone, for text and icons on a tinted surface (primary … info, muted)
- `text-on-{color}` - `--cffy-on-{color}`, black or white picked for a solid `bg-{color}` fill (primary … info)
- `text-on-{color}-container` - pairs with `bg-{color}-container` (see [Container Backgrounds](#container-backgrounds))
- `text-{color}-inverse` - the color on an inverse surface such as a toast or tooltip (primary … info, muted)

### Background Colors

**Pattern:** `bg-{color}` (same colors as text), plus `bg-{color}-fixed` for tonal variants

```html
<div class="bg-primary">Primary</div>
<div class="bg-primary-fixed">Tonal primary</div>
<div class="bg-gradient">Gradient</div>
```

### Border Colors

**Pattern:** `border border-{color}` with `primary`, `secondary`, `accent`, `success`, `warning`, `danger`, `muted`, `neutral`, `white`, `black`, `dark`, `transparent`. `border-neutral` is `--cffy-on-background` (flips with dark mode); `white`/`black`/`dark` are fixed.

**Opacity:** `border-opacity-{0|5|10|20|…|90|100}` fades the border color toward transparent.

```html
<div class="border border-primary">Primary border</div>
<div class="border border-neutral border-opacity-10">Subtle neutral divider</div>
```

## Spacing

Colorffy uses a consistent spacing system with sizes: `px`, `0`–`10`, `auto` (from the `$spacing-sizes` map). Steps `1`–`10` read the `--cffy-space-*` tokens (`1` = 0.25rem, `2` = 0.5rem, `3` = 1rem, `4` = 1.5rem, `5` = 3rem, then `--cffy-space-72`/`-96`/`-120`/`-144`/`-192` = 4.5/6/7.5/9/12rem), so `--cffy-space-unit` and the density rescale them; `gap-*` steps are `n` × `--cffy-space-unit` (`--cffy-space-4` … `--cffy-space-40`, 0.25rem … 2.5rem).

### Margin

**Pattern:** `m{side}-{size}` where size is `px` (1px), `0` (0), `1` (0.25rem), `2` (0.5rem), `3` (1rem), `4` (1.5rem), `5` (3rem), `6` (4.5rem), `7` (6rem), `8` (7.5rem), `9` (9rem), `10` (12rem); `auto` exists for `m`, `mx`, `my`, `ms` and `me` only

```html
<div class="m-3">All sides</div>
<div class="mx-3">Horizontal (left + right)</div>
<div class="my-3">Vertical (top + bottom)</div>
<div class="mt-3">Top</div>
<div class="me-3">Right (end)</div>
<div class="mb-3">Bottom</div>
<div class="ms-3">Left (start)</div>
```

### Padding

**Pattern:** `p{side}-{size}` (same size scale as margin)

```html
<div class="p-3">All sides</div>
<div class="px-3">Horizontal</div>
<div class="py-3">Vertical</div>
<div class="pt-3">Top</div>
<div class="pe-3">Right (end)</div>
<div class="pb-3">Bottom</div>
<div class="ps-3">Left (start)</div>
```

### Responsive Spacing

Add breakpoint prefixes: `sm`, `md`, `lg`, `xl`, `xxl`

```html
<!-- Margin responsive to breakpoints -->
<div class="m-2 m-md-4 m-lg-5">Responsive margin</div>

<!-- Padding responsive to breakpoints -->
<div class="p-1 p-sm-2 p-md-3">Responsive padding</div>
```

## Display

```html
<!-- Display types -->
<div class="d-none">Hidden</div>
<div class="d-block">Block</div>
<div class="d-inline-block">Inline block</div>
<div class="d-flex">Flex</div>
<div class="d-inline-flex">Inline flex</div>
<div class="d-grid">Grid</div>

<!-- Responsive display -->
<div class="d-none d-md-block">Hidden on mobile, block on medium+</div>
<div class="d-block d-lg-flex">Block on mobile, flex on large+</div>
```

## Typography

### Font Family

```html
<p class="font-primary">Primary font family</p>
<p class="font-secondary">Secondary font family</p>
```

### Font Size

**Pattern (v2.5+):** `fs-{4xs|3xs|2xs|xs|sm|base|lg|xl|2xl|3xl|4xl|5xl}` — t-shirt scale anchored at `base` (16px). Each class sets the size and its paired line-height.

```html
<p class="fs-base">Base size</p>
<p class="fs-2xs">Small variant</p>
<p class="fs-2xl">Display text</p>
<p class="fs-5xl">Extra large</p>
```

**Removed in 3.0:** `fs-100`…`fs-600`, `fs-sm-100`…`fs-sm-500`, `fs-xl-100` (font-size only). Their t-shirt equivalents also set the paired line-height; add `lh-1` to keep a tight line box (icons).

### Display Styles

Use `display-1` through `display-4` for prominent marketing and editorial headings. They use the primary font, a unit line height, and built-in weight and tracking.

```html
<h1 class="display-1">Primary display heading</h1>
<h2 class="display-2">Secondary display heading</h2>
<h3 class="display-3">Section display heading</h3>
<h4 class="display-4">Card display heading</h4>
```

### Font Weight

**Pattern:** `fw-{400,500,600,700,800}` (400=normal, 700=bold)

```html
<p class="fw-400">Normal</p>
<p class="fw-700">Bold</p>
```

### Text Alignment

```html
<p class="text-left">Left aligned</p>
<p class="text-start">Start aligned (LTR: left, RTL: right)</p>
<p class="text-center">Center aligned</p>
<p class="text-right">Right aligned</p>
<p class="text-end">End aligned (LTR: right, RTL: left)</p>

<!-- Responsive text alignment -->
<p class="text-start text-md-center text-lg-end">
  Responsive alignment
</p>
```

### Text Transform

```html
<p class="text-lowercase">lowercase text</p>
<p class="text-uppercase">UPPERCASE TEXT</p>
<p class="text-capitalize">Capitalized Text</p>
<p class="fl-capitalize">First Letter Capitalized</p>
```

### Text Wrapping

```html
<p class="text-wrap">Normal wrapping</p>
<p class="text-nowrap">No wrapping</p>
<p class="text-wrap-balance">Balanced text wrapping</p>
<p class="text-break">Break long words</p>
<p class="text-keep-all">Keep words together</p>
<p class="text-truncate">Truncate with ellipsis...</p>
<p class="line-clamp-2">Cut after two lines (also line-clamp-3)</p>
```

### Line Height

```html
<p class="lh-1">Line height 1</p>
<p class="lh-sm">Small line height (1.25)</p>
<p class="lh-base">Base line height (1.5)</p>
<p class="lh-md">Medium line height (1.75)</p>
<p class="lh-lg">Large line height (2)</p>
```

### Text Decoration

```html
<p class="text-decoration-underline">Dashed underline</p>

<!-- Text with side lines -->
<div class="text-decoration-side-lines">
  Text with lines on both sides
</div>

<!-- Text with single line -->
<div class="text-decoration-side-lines decoration-single-line">
  Text with line on one side
</div>
```

### Text Headings

Predefined heading styles:

```html
<!-- Hero heading (extra large, bold) -->
<h1 class="text-hero">Hero Heading</h1>

<!-- Standard heading -->
<h2 class="text-heading">Standard Heading</h2>
<h2 class="text-heading heading-lg">Large Heading</h2>
<h2 class="text-heading heading-xl">Extra Large Heading</h2>

<!-- Subheading with optional paragraph -->
<h3 class="text-subheading">Subheading</h3>
<p>Subheading with description</p>

<!-- Subheading with custom margins -->
<h3 class="text-subheading">Default margin</h3>
<h3 class="text-subheading subheading-m1">Tight margin</h3>
<h3 class="text-subheading subheading-m0">No margin</h3>

<!-- Subheading with linkable hash -->
<h3 class="text-subheading" data-link="true">
  Linkable Subheading (shows hash icon on hover)
</h3>

<!-- Title with hover effect on description -->
<h4 class="text-title-description">Title</h4>
<p class="subtitle-1">Highlighted on hover</p>
```

### Text Effects

```html
<!-- Highlight with pulse animation -->
<span class="text-highlight highlight-pulse">Pulsing text</span>
```

### Font Variations

```html
<!-- Tabular numbers (for consistent number alignment) -->
<p class="tabular-numbers">1234567890</p>
```

### Icon Weight (Material Icons)

For variable Material Icons:

```html
<span class="material-icons iw-semi-bold">home</span>
<span class="material-icons iw-bold">home</span>
<span class="material-icons ie-low">home</span>
```

## Backgrounds

### Background Colors

**Pattern:** `bg-{color}` where color is theme (primary, secondary, accent), semantic (success, warning, danger, info), neutral (dark, white), surface (body, surface-base, surface-pane), or special (frosted, transparent)

```html
<div class="bg-primary">Primary</div>
<div class="bg-success">Success</div>
<div class="bg-surface-pane">Surface pane</div>
<div class="bg-frosted">Frosted glass</div>
```

### Container Backgrounds

**Pattern:** `bg-{color}-container` with `text-on-{color}-container` (tinted surface and its text, for primary, secondary, accent, success, warning, danger, info, muted; adapts to dark mode)

```html
<div class="bg-success-container text-on-success-container">Payment received</div>
```

### Emphasis Backgrounds

**Pattern:** `bg-{color}-emphasis` (darker variants for primary, secondary, accent, success, warning, danger)

```html
<div class="bg-primary-emphasis">Primary emphasis</div>
```

### Fixed (Tonal) Backgrounds

**Pattern:** `bg-{color}-fixed` (35% opacity tonal variants for primary, secondary, accent, success, warning, danger)

```html
<div class="bg-primary-fixed">Tonal primary (35% opacity)</div>
```

### Background Opacity

**Pattern:** `bg-opacity-{0,10,25,50,75,100}` (combine with fixed backgrounds)

```html
<div class="bg-primary-fixed bg-opacity-50">50% opacity</div>
```

### Gradient Backgrounds

```html
<!-- Default gradient -->
<div class="bg-gradient">Gradient background</div>

<!-- Gradient variants (if available) -->
<div class="bg-gradient gradient-primary">Primary gradient</div>
<div class="bg-gradient gradient-secondary">Secondary gradient</div>
```

### Enhanced Backgrounds (Modern CSS)

Advanced background utilities using modern CSS color functions:

#### Color Mix

Blend two colors together:

```html
<div class="bg-color-mix">Mixed color background</div>
```

**CSS Variables:**
- `--_bg-color-one`: First color (default: primary)
- `--_bg-color-two`: Second color (default: white)
- `--_bg-color-mix-opacity`: Mix ratio (default: 90%)

```html
<div class="bg-color-mix" style="--_bg-color-one: var(--cffy-accent-a10); --_bg-color-mix-opacity: 70%;">
  Custom color mix
</div>
```

#### Relative Color

Manipulate colors with relative color syntax:

```html
<div class="bg-relative-color">Relative color background</div>
```

**CSS Variables:**
- `--_bg-relative-base-color`: Base color to manipulate
- `--_bg-relative-alpha`: Alpha channel (0-1)

```html
<div class="bg-relative-color" style="--_bg-relative-base-color: var(--cffy-success-a10); --_bg-relative-alpha: 0.5;">
  Semi-transparent success
</div>
```

#### Bordered Gradient

Background with gradient border effect:

```html
<div class="bg-bordered-gradient">
  Bordered gradient background
</div>
```

**CSS Variables:**
- `--_bg-color`: Background base color
- `--_bg-border-size`: Border thickness (default: 2px)

## Borders

Every border class is a modifier on `.border` and does nothing on its own. `.border` draws a 1px solid `--cffy-outline-surface` line on all four sides; modifiers change the side, width, style and color.

```html
<div class="border">1px outline border</div>
<div class="border border-md border-primary">Thicker, primary-colored</div>
<div class="border border-dashed border-top">Dashed, top side only</div>
```

There are no Bootstrap-style `border-0`, `border-top-0`, `border-start`/`border-end` or numeric `border-{1-5}` classes. To remove a border, leave `.border` off.

### Border Sides

**Pattern:** `border border-{side}`

- **Physical:** `border-top`, `border-bottom`, `border-left`, `border-right`
- **Logical:** `border-block-start`, `border-block-end`, `border-inline-start`, `border-inline-end`, `border-block` (top + bottom), `border-inline` (start + end)

The physical names are aliases of the logical ones (`border-left` = `border-inline-start`), so `border-left` and `border-right` swap sides in RTL.

```html
<div class="border border-bottom">Bottom divider</div>
<div class="border border-block">Top and bottom</div>
<div class="border border-md border-primary border-inline-start">Accent bar on the start side</div>
```

### Border Width & Style

- **Width:** `border-md` (2px), `border-lg` (3px), `border-xl` (4px), `border-xxl` (5px). Plain `.border` is 1px.
- **Style:** `border-dashed`, `border-dotted`. Plain `.border` is solid.

```html
<div class="border border-lg border-dashed">3px dashed border</div>
<div class="border border-dotted border-bottom">Dotted bottom divider</div>
```

### Border Colors

Color (`border-primary`, `border-neutral`, …) and opacity (`border-opacity-{0|5|10|20|…|90|100}`) modifiers are listed under [Border Colors](#border-colors) in the Colors section.

### Gradient Borders

| Class | Effect |
|---|---|
| `border-gradient` | Static 120° linear gradient edge, primary by default |
| `border-animated` | Rotating conic glow around the element, primary by default. Needs its own background and an isolated parent (see below) |
| `border-gradient-spin` | Rotating conic border with a soft halo, `orange` by default. Add `spin-card` to fill the inside with `--cffy-surface-body-pane` |
| `border-gradient-corners` | Highlights two opposite corners in the current border color, so pair it with a color modifier |

**Presets:** `gradient-{name}`, either a theme color (`primary`, `secondary`, `accent`, `success`, `warning`, `danger`, `info`) or a fixed palette (`pink`, `magenta`, `emerald`, `cyan`, `rose`, `purple`, `yellow`, `orange`, `lime`, `amber`, `red`, `blue`, `gray`, `white`, `indigo`, `indigo-dark`, `violet`, `green`, `fuchsia`, `navy`). Width modifiers apply to gradient borders too.

```html
<div class="border border-gradient">Primary gradient edge</div>
<div class="border border-md border-gradient gradient-cyan">Cyan gradient edge</div>
<div class="border border-md border-gradient-spin rounded-lg">Spinning border</div>
<div class="border border-md border-primary border-gradient-corners rounded-lg">Corner highlights</div>

<!-- The glow sits at z-index -1: without a background it fills the box,
     and without an isolated parent (.pane-content already isolates) it is hidden -->
<div class="isolate">
  <div class="border border-animated gradient-accent bg-surface-pane rounded-lg">Animated glow</div>
</div>
```

`border-gradient` and `border-gradient-spin` fill the inside with `--cffy-background`, so on another surface the box shows the page background, not the surface color.

### Border Radius

Radius classes work without `.border`.

**Pattern:** `rounded-{none|sm|md|lg|xl|full}`, per side `rounded-{t|r|b|l}-{none|sm|md|lg|xl|full}`, raw `border-radius-{0|4|6|8|12|25|50}` (px)

**Scale:** `none` 0, `sm` 6px, `md` 8px, `lg` 12px, `xl` 25px, `full` `--cffy-radius-full` (9999px, a pill or circle at any size). The raw `border-radius-50` class is a fixed 50px.

```html
<!-- All corners -->
<div class="rounded-md">Medium radius</div>
<div class="rounded-full">Fully rounded</div>

<!-- Individual sides (t=top, r=right, b=bottom, l=left) -->
<div class="rounded-t-lg">Top corners</div>
<div class="rounded-r-none">No right corners</div>
<div class="border-radius-4">4px corners</div>
```

## Shadows

**Pattern:** `shadow-{none,sm,md,lg,xl}` (omit size for default)

```html
<div class="shadow">Default shadow</div>
<div class="shadow-lg">Large shadow</div>
```

## Filters

### Invert

```html
<img class="filter-invert" src="...">Theme-aware invert</img>
```

### Hue Rotate

**Pattern:** `filter-hue-rotate-{0,15,30,45,60,90,180,270}`

```html
<img class="filter-hue-rotate-90" src="...">90 degrees</img>
```

### Grayscale, Sepia, Saturate, Brightness, Contrast

**Pattern:** `filter-{type}-{value}` where value is `0`, `25`, `50`, `75`, `100` (omit for 100), or `200` (sepia/saturate/brightness/contrast only)

```html
<!-- Grayscale -->
<img class="filter-grayscale" src="...">100% grayscale</img>
<img class="filter-grayscale-50" src="...">50% grayscale</img>

<!-- Sepia, Saturate, Brightness, Contrast use same pattern -->
<img class="filter-brightness-200" src="...">200% brightness</img>
```

## Masks

**Shapes:** `mask-shape` plus one of `shape-bum`, `shape-arch`, `shape-pill`, `shape-sunny`, `shape-gem`, `shape-cookie-6`, `shape-cookie-9`, `shape-cookie-12`, `shape-clover-4`, `shape-clover-8` clips an element (usually an image) to an SVG shape; add `shape-stretch` to scale the shape to 115% so less of the edge is cut. `UiAvatar`'s `maskShape` and `UiIconShapes` use the same shapes. Uses the unprefixed `mask-image` (Safari 15.4+).

**Fades:** `mask-inline` fades the inline end and `mask-block` the bottom (the last 5%), for scrolling rows and clipped text.

```html
<img class="mask-shape shape-gem" src="/team/ana.jpg" alt="Ana Morales">
<div class="d-flex overflow-auto mask-inline">…</div>
```

## Position

```html
<div class="position-static">Static</div>
<div class="position-relative">Relative</div>
<div class="position-absolute">Absolute</div>
<div class="position-fixed">Fixed</div>
<div class="position-sticky">Sticky</div>
```

### Positioning Helpers

```html
<!-- Top/Bottom/Left/Right -->
<div class="position-absolute top-0">Top 0</div>
<div class="position-absolute bottom-0">Bottom 0</div>
<div class="position-absolute start-0">Left 0</div>
<div class="position-absolute end-0">Right 0</div>

<!-- Center positioning -->
<div class="position-absolute top-50 start-50 translate-middle">
  Centered
</div>
```

## Sizing

### Width & Height

**Pattern:** `{w|h}-{50,75,100,auto,fit,fixed}`, `min-{w|h}-auto`

```html
<div class="w-100">100% width</div>
<div class="h-50">50% height</div>
```

### Max Width (container scale)

**Pattern:** `max-w-{3xs|2xs|xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl}` — reads `--cffy-container-*` (16rem … 80rem)

```html
<form class="max-w-sm mx-auto">…</form>
<article class="max-w-3xl">…</article>
```

### Viewport Sizing

**Pattern:** `{vw|vh}-100`, `min-{vw|vh}-100`

```html
<div class="vh-100">100vh height</div>
<div class="min-vh-100">Min 100vh</div>
```

## Visibility

```html
<div class="visible">Visible</div>
<div class="invisible">Invisible (takes space)</div>

<!-- Screen reader only -->
<div class="visually-hidden">Hidden visually, accessible</div>
```

## Transforms

### Rotate

**Pattern:** `rotate-{0,45,90,180,270}`

```html
<div class="rotate-90">Rotate 90deg</div>
```

### Translate

**Pattern:** `translate-{x|y}-{size}` or `translate-{x|y}--{size}` (negative). Uses the spacing scale (`px`, `0`–`10`, same as margin/padding).

```html
<div class="translate-x-3">Right 1rem</div>
<div class="translate-x--3">Left 1rem</div>
<div class="translate-y-3">Down 1rem</div>
<div class="translate-y--3">Up 1rem</div>
```

### Scale

**Pattern:** `scale-{0,50,75,100,125,150}` (100=normal)

```html
<div class="scale-100">Normal</div>
<div class="scale-150">150%</div>
```

## Cursors

**Pattern:** `cursor-{type}` where type is `auto`, `pointer`, `not-allowed`, `wait`, `move`, `grab`, `text`

```html
<div class="cursor-pointer">Pointer cursor</div>
```

## Opacity

**Pattern:** `opacity-{0,25,50,75,100}`

```html
<div class="opacity-50">50% opacity</div>
```

## Z-Index

**Pattern:** `z-{0,1,2,3,auto}` (1=10, 2=20, 3=30)

```html
<div class="z-3">Z-index 30</div>
```

## Aspect Ratio

**Pattern:** `ratio ratio-{1x1,4x3,16x9,21x9}`

```html
<div class="ratio ratio-16x9">16:9 Aspect</div>
```

## Overflow

```html
<div class="overflow-auto">Auto overflow</div>
<div class="overflow-hidden">Hidden overflow</div>
<div class="overflow-visible">Visible overflow</div>
<div class="overflow-scroll">Scroll overflow</div>

<!-- Directional overflow -->
<div class="overflow-x-auto">Horizontal scroll</div>
<div class="overflow-y-auto">Vertical scroll</div>
```

## Isolation

```html
<div class="isolate">Create stacking context</div>
<div class="isolation-auto">Auto isolation</div>
```

## Mix Blend Mode

**Pattern:** `mix-blend-{normal,multiply,screen,overlay,darken,lighten}`

```html
<div class="mix-blend-multiply">Multiply</div>
```

## Scroll Behavior

```html
<div class="scroll-smooth">Smooth scrolling</div>
<div class="scroll-auto">Auto scroll</div>
```

## User Select

```html
<div class="user-select-none">Cannot select</div>
<div class="user-select-all">Select all</div>
<div class="user-select-auto">Auto select</div>
```

## Transitions

Names for Vue's `<Transition>` / `<TransitionGroup>`: `fade`, `slide-up`, `slide-down`, `slide-start`, `slide-end` (inline, RTL-aware), `scale`, `list` (TransitionGroup; moves the remaining items), `page` and `layout` (Nuxt `app.pageTransition` / `layoutTransition`; don't combine with `experimental.viewTransition`). `slide-block` is the older vertical slide used by toasts.

```vue
<Transition name="fade" mode="out-in">
  <span v-if="saved" key="saved">Saved</span>
  <span v-else key="idle">Unsaved changes</span>
</Transition>

<TransitionGroup name="list" tag="ul" class="list-group">
  <li v-for="item in items" :key="item.id" class="list-group-item">…</li>
</TransitionGroup>
```

Hooks (on `:root` or a wrapper): `--cffy-transition-enter-duration` (`--cffy-duration-300`), `-leave-duration` (`--cffy-duration-200`), `-enter-easing` (`--cffy-ease-decelerate`), `-leave-easing` (`--cffy-ease-accelerate`), `-distance` (`--cffy-space-16`), `-scale` (`0.95`). Reduced motion keeps the fade and drops movement and scaling. Removed in 3.0: `slide` / `slide-inline` (use `slide-start`), `fade-inline` (use `slide-end`), `table` (use `list`), `table-td-fade`.

## Quick Reference: Common Patterns

### Center Content

```html
<!-- Flexbox centering -->
<div class="d-flex justify-content-center align-items-center">
  Centered content
</div>

<!-- Absolute centering -->
<div class="position-relative">
  <div class="position-absolute top-50 start-50 translate-middle">
    Centered
  </div>
</div>

<!-- Text centering -->
<p class="text-center">Centered text</p>
```

### Card with Shadow

```html
<div class="bg-white rounded shadow-md p-4">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>
```

### Responsive Spacing

```html
<div class="p-2 p-md-4 p-lg-5 m-1 m-md-2 m-lg-3">
  Responsive padding and margin
</div>
```

### Full-Width Banner

```html
<div class="w-100 bg-primary text-white p-3 text-center">
  Full-width banner
</div>
```

### Sticky Header

```html
<header class="position-sticky top-0 bg-white shadow z-3">
  Sticky header
</header>
```
