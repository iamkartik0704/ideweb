---
name: Compile
description: A landing page centered on reviewing an agent's edit.
colors:
  signal: "#d9eead"
  signal-ink: "#20291b"
  ground: "#171a17"
  surface: "#20251f"
  raised: "#292f27"
  ink: "#f0f3e9"
  muted: "#b2bbae"
  line: "#3d4639"
  proof-window: "#171c17"
  diff-added: "#303e28"
  diff-added-ink: "#e1f4c9"
  diff-removed: "#282c26"
  diff-removed-ink: "#b5beb1"
  primary-hover: "#ecf8d5"
typography:
  display:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(3.25rem, 6vw, 5.85rem)"
    fontWeight: 660
    lineHeight: 0.97
    letterSpacing: "-0.039em"
  headline:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(2.35rem, 4.8vw, 4.35rem)"
    fontWeight: 640
    lineHeight: 1.02
    letterSpacing: "-0.039em"
  title:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(1.45rem, 2.4vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  body:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(1.02rem, 1.6vw, 1.19rem)"
    lineHeight: 1.53
  label:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "0.88rem"
    fontWeight: 620
  code:
    fontFamily: '"JetBrains Mono Variable", Consolas, monospace'
    fontSize: "clamp(0.66rem, 1.06vw, 0.88rem)"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  control: "4px"
  panel: "6px"
  media: "8px"
  exercise: "10px"
spacing:
  page-gutter: "clamp(1.15rem, 4.4vw, 4.5rem)"
  page-max: "82rem"
  hero-gap: "clamp(1.35rem, 4vw, 4.5rem)"
  exercise-inset: "clamp(0.65rem, 1.5vw, 1.25rem)"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "3.12rem"
    padding: "0 1.05rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-text:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "2.45rem"
    padding: "0.35rem 0"
  edit-exercise:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    rounded: "{rounded.exercise}"
    padding: "{spacing.exercise-inset}"
  proof-window:
    backgroundColor: "{colors.proof-window}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  screenshot-frame:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.media}"
  installer-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
---

# Design System for Compile

## Overview

**Creative North Star: "Edit review"**

The landing page opens with a proposed code change that visitors can inspect and apply. Dark graphite and field-green surfaces frame the exercise. Real screenshots carry the product tour.

**Key Characteristics**

- A single lime accent for the review exercise and primary actions.
- Flat surfaces with one-pixel rules between sections, rows, and panels.
- Archivo Variable for the interface and JetBrains Mono Variable for code.

## Colors

Signal lime fills the exercise and download actions. It also marks keyboard focus, selected controls, and additions. Graphite grounds the page, while field-green surfaces distinguish the editor chrome, panels, and selection states. Near-white ink carries headings and body content, with muted ink for supporting text. Added diff rows use a green fill and plus sign. Removed rows recede into a dimmer fill with a minus sign and strikethrough.

## Typography

Archivo Variable serves both display and interface text, with compact leading on headings and a wider line height for descriptive copy. JetBrains Mono Variable marks the filename, code, output values, and package extensions. The hero description is capped at 27rem.

## Layout

The page uses a shared centered column with fluid gutters. The desktop hero gives the edit exercise slightly more width than the headline, and the screenshot tour pairs a narrow selector with a broad image. The hero stacks at 52rem. At 38rem the navigation wraps onto its own row, the tour controls wrap above the image, and the release picker follows its heading. At 23rem the edit toolbar and line-number gutter tighten.

## Elevation & Depth

Tonal surfaces and one-pixel rules establish hierarchy. A dim backdrop sets off media and documentation dialogs. The installer uses an inset lime rule to identify the selected platform.

## Shapes

Corners stay compact. Controls use a 4px radius, editor and installer panels use 6px, and screenshot and dialog frames use 8px. The outer exercise uses 10px around the nested editor.

## Components

- **Navigation and actions.** The comπle wordmark pairs with a compact outlined π mark. Primary download actions use lime with dark text. Supporting actions use directly labeled text and icons. Keyboard focus uses a two-pixel lime outline.
- **Edit exercise.** Keep Original and Proposed or Applied views beside the filename, with sample input and output below the code. The added line reveals when the proposal appears. The system reduced-motion preference controls that reveal, the screenshot fade, and smooth scrolling.
- **Screenshot tour.** A ruled selector controls the screenshot and its caption. The framed image preserves the complete screenshot and can open in a media dialog.
- **Installer picker.** Three equal-width operating-system options sit over the release details. The chosen option uses a green surface and lime underline. The primary file uses a lime action, with any alternate file presented as an outlined action.

## Do's and Don'ts

- Do use tonal fills and one-pixel rules to separate related content.
- Do keep the original code, proposed change, and resulting output easy to compare.
- Do use the shipped product screenshots at their original proportions.
