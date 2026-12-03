---
name: Paw Patrol
description: A calm clinic inventory workspace for desk use and screen sharing.
colors:
  hunter-green: "#023933"
  action-green: "#17594b"
  beige: "#e7dbc5"
  polar-snow: "#fdfefd"
  page: "#f2ede4"
  text: "#193e34"
  muted: "#56675f"
  border: "#dedfd5"
  focus: "#548566"
  nav-active: "#32604e"
  nav-hover: "#164d41"
  button-hover: "#eff1e9"
  good-text: "#16695d"
  good-bg: "#e8f0e5"
  low-text: "#8a5508"
  low-bg: "#fff3d9"
  out-text: "#a12a3a"
  out-bg: "#ffebee"
  neutral-bg: "#f0f4f6"
  danger-text: "#a02c38"
  danger-bg: "#fff7f8"
  danger-hover: "#ffe9ec"
  table-head: "#f5f5ee"
  table-hover: "#f8faf4"
typography:
  headline:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "2rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 650
    lineHeight: 1.5
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 550
  caption:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
rounded:
  badge: "4px"
  compact-control: "5px"
  control: "6px"
  navigation: "7px"
  notice: "8px"
  summary: "10px"
  panel: "12px"
spacing:
  step-4: "4px"
  step-8: "8px"
  step-12: "12px"
  step-16: "16px"
  step-20: "20px"
  step-24: "24px"
  step-28: "28px"
  step-32: "32px"
  step-36: "36px"
components:
  button-primary:
    backgroundColor: "{colors.action-green}"
    textColor: "{colors.polar-snow}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.polar-snow}"
    textColor: "#254d3d"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-danger:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger-text}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  panel:
    backgroundColor: "{colors.polar-snow}"
    rounded: "{rounded.panel}"
  badge-low:
    backgroundColor: "{colors.low-bg}"
    textColor: "{colors.low-text}"
    rounded: "{rounded.badge}"
    padding: "4px 7px"
  nav-active:
    backgroundColor: "{colors.nav-active}"
    textColor: "{colors.polar-snow}"
    rounded: "{rounded.navigation}"
    padding: "12px 14px"
---

# Design System: Paw Patrol

## Overview

**Creative North Star: "The Calm Clinic Desk"**

A quiet, practical workspace with a dark green navigation anchor, warm beige emphasis, and near-white working surfaces. The interface keeps supply names, quantities, thresholds, and actions readable at a clinic desk and during screen sharing.

Density comes from compact tables and restrained labels; clear spacing and tonal surfaces separate tasks. Rounded controls soften the utility interface without turning every element into a pill.

**Key Characteristics:**

- Dark navigation with light working surfaces
- Compact tables with tabular stock quantities
- Beige emphasis for reorder attention
- Visible labels alongside stock status colors

## Colors

The palette combines warm paper tones and deep botanical greens, with amber and red used for stock exceptions.

### Primary

- **Hunter Green** anchors navigation, sign-in storytelling, primary hover, and confirmations.
- **Action Green** identifies primary actions, selected demo roles, and input carets.

### Neutral

- **Polar Snow** supplies the table, panel, control, and top-bar surfaces.
- **Beige** marks the reorder attention banner and avatar.
- **Page** is the warm background behind the working surfaces.
- **Text**, **Muted**, and **Border** separate content hierarchy without heavy decoration.

### Status

- **Good**, **Low**, and **Out** text/background pairs provide readable badges for stock state. The neutral badge carries metadata. Danger colors belong to destructive reset actions.

**The Labeled Status Rule.** Every stock color is accompanied by a readable status label or numeric quantity.

## Typography

Inter is requested first, followed by the operating system sans-serif stack. The interface uses compact sans-serif text and tabular stock numerals. Page headings use the headline role; section headings use title; control labels use label. Table and activity text commonly use the label size, with secondary metadata at caption size and compact badges at 0.6875rem.

The sign-in story has a distinct large heading (3.4rem, weight 550, line height 1.13), scaling down across narrower viewports. It is a surface-specific treatment, not the default workspace heading.

## Layout

Desktop uses a fixed left rail (236px), a top bar (68px), and a centered workspace capped at 1600px with 36px horizontal gutters. Four summary columns sit above paired panels; the table retains compact, aligned rows and its own horizontal scroll region. Typical panel headers use 22px by 24px padding, while table cells use 16px by 20px.

At 1200px and below the rail narrows to 210px and workspace gutters to 24px; the stock editor becomes two columns. At 950px, paired panels and settings stack while summaries retain two columns. At 700px, the rail becomes a static header with horizontally scrolling navigation, workspace gutters become 16px, the top bar is 52px, filters wrap, and the stock editor becomes one column. At 1500px and above summary and activity spacing expands.

## Elevation & Depth

Panels are flat, separated by subtle borders, warm page color, and Polar Snow surfaces. Elevation is reserved for transient feedback and the destructive dialog: toast shadow `0 8px 30px #02393322`; dialog shadow `0 20px 80px #02393344`; dialog backdrop `#02393388`.

**The Flat Workspace Rule.** Keep working panels flat; reserve shadows for toast and dialog layers.

## Shapes

Rectangular panels have gentle corners, controls use tighter rounding, and status badges are compact rounded rectangles. Icons sit in small rounded squares or circular activity markers. Avatar circles identify accounts. One-pixel borders organize dense information; the focus outline is a visible 3px green stroke with a 3px offset, or 2px around search.

## Components

### Buttons

Primary buttons use Action Green and Polar Snow text, shifting to Hunter Green on hover. Secondary buttons use Polar Snow with a subtle border and pale hover surface. Danger buttons use rose-tinted surfaces and red text, becoming darker pink on hover. Shared controls have a 40px minimum height; disabled actions reduce opacity to 0.5 and use a not-allowed cursor. Text actions underline on hover.

### Chips

Status badges use compact label text (0.6875rem, weight 550, line height 1.2) and paired status foreground/background colors. Stock labels remain legible without relying on color alone.

### Cards / Containers

Polar Snow panels use the panel radius and subtle border. Summary cards have slightly tighter corners and 20px by 22px padding at standard desktop size. Beige attention banners have a warm border and wrap their actions on mobile.

### Inputs / Fields

Search uses a bordered, gently rounded wrapper with an icon and transparent input. Its wrapper receives focus via `:focus-within`; placeholders use the Muted color at full opacity. Selects share the light surface and compact field scale. Editor inputs use 10px padding, explicit labels, and a five-pixel corner. Error text is red and appears beneath the form.

### Navigation

The fixed green rail uses muted light text, a darker hover surface, and a lighter green active surface identified with `aria-current`. Mobile retains the same links in a horizontal scrolling row. Navigation labels stay on one line.

### Inventory Table and Stock Gauge

Column headings use a pale neutral surface and compact semibold text. Rows use fine dividers and a pale hover surface. Supply names are stronger than secondary identifiers. The stock gauge is a four-pixel track with fill and threshold marker; a numeric quantity and unit remain available. Stock update controls open an inline editor above the current view rather than a new modal.

### Feedback and Reset Dialog

Stock confirmations appear in a green toast and enter once over 0.2 seconds. Buttons and links transition color over 0.18 seconds; gauges transition width over 0.2 seconds. Reduced motion removes animation and transition. Reset uses a native dialog with a dim green backdrop, explanatory copy, a keep-data action, and a visually distinct destructive action.

## Do's and Don'ts

### Do:

- Do preserve Hunter Green navigation, Polar Snow working surfaces, and beige emphasis.
- Do pair status colors with explicit stock labels and numeric quantities.
- Do keep visible keyboard focus and horizontal table scrolling.
- Do retain context by opening stock changes inline.

### Don't:

- Don't use amber or red as decorative primary actions.
- Don't replace table overflow with clipped quantity or action columns.
- Don't add ambient shadows to every panel.
