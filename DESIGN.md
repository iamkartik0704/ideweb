---
name: Compile
description: A desktop IDE landing page centered on an interactive code map and real workspace captures.
colors:
  signal: "#f0c584"
  signal-ink: "#2b2317"
  signal-hover: "#ffda9f"
  rose: "#e7a198"
  oxblood: "#45282d"
  oxblood-deep: "#2c1b20"
  oxide: "#58202e"
  accent: "#c4dfbd"
  stage: "#91b394"
  stage-edge: "#678975"
  ground: "#121a17"
  surface: "#1a2620"
  raised: "#24332a"
  ink: "#f4f2e9"
  muted: "#bdcbbf"
  line: "#3a4d42"
  border-strong: "#748c7c"
typography:
  display:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(3.35rem, 8vw, 8.25rem)"
    fontWeight: 605
    lineHeight: 0.92
    letterSpacing: "-0.039em"
  headline:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(2.35rem, 4.8vw, 4.35rem)"
    fontWeight: 640
    lineHeight: 1.02
    letterSpacing: "-0.039em"
  body:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(1rem, 1.35vw, 1.19rem)"
    lineHeight: 1.53
  label:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "0.88rem"
    fontWeight: 620
  code:
    fontFamily: '"JetBrains Mono Variable", Consolas, monospace'
    fontSize: "0.68rem"
    fontWeight: 400
    lineHeight: 1.5
  trace-code:
    fontFamily: '"JetBrains Mono Variable", Consolas, monospace'
    fontSize: "clamp(0.65rem, 1.05vw, 0.81rem)"
    fontWeight: 400
    lineHeight: 1.65
  signature:
    fontFamily: '"Excalifont", cursive'
    fontSize: "clamp(1.85rem, 3.35vw, 3rem)"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  control: "4px"
  panel: "6px"
  media: "8px"
  workspace: "12px"
spacing:
  page-gutter: "clamp(1rem, 4vw, 4.5rem)"
  page-max: "82rem"
  hero-max: "96rem"
  hero-gap: "clamp(1.8rem, 3vw, 3.2rem)"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "3.12rem"
  button-text:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
  button-workspace:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "3.12rem"
  code-map:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.workspace}"
  map-node:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  map-node-selected:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
  screenshot-frame:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.workspace}"
  trace-workbench:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.workspace}"
  trace-play:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    rounded: "{rounded.control}"
    size: "2.5rem"
  installer-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
  download-section:
    backgroundColor: "{colors.oxblood}"
    rounded: "{rounded.workspace}"
---

# Design system for Compile

## Overview

**Creative North Star: "Explore the workspace"**

The hero opens into a full-width interactive workspace. Visitors can orbit the dependency map, inspect files, or switch to a capture of the desktop IDE. The gallery and execution trace show how the same tools work on real code.

**Key Characteristics**

- A sage canvas, pine workspace chrome, muted rose-red accents, and amber controls.
- File relationships and source excerpts drawn from Compile’s desktop source.
- Real editor captures and an execution trace computed from the demo example.
- Archivo Variable for interface text and JetBrains Mono Variable for source details.

## Colors

Pine forms the page, workspace chrome, and inspector. Sage lights the 3D field. Warm rose emphasizes the hero line and the execution trace, and dark oxide marks the moving pulses on the sage map. Oxblood backs the active source line, the trace canvas, and the download section. Amber marks the primary download, keyboard focus, the selected file, and the trace controls. The 2D view uses a dotted pine field with sage connections and amber selection.

## Typography

Archivo Variable carries the comπle wordmark, oversized headline, and interface text. JetBrains Mono Variable identifies file labels, source excerpts, graph metadata, and trace readouts. The handwritten `~π` beside the gallery title uses Excalifont.

## Layout

The hero extends to 96rem, with a centered introduction above a canvas that reaches 41rem high. On desktop, the live scene sits between the source explorer and inspector. The inspector moves below the map at 60rem. At 40rem the canvas comes first, followed by the searchable file list and inspector. Short map labels retain accessible file names.

The gallery uses a sticky stack of screenshots with jump links above it. Each image covers the previous image as the page scrolls. The final image scrolls away as the execution trace comes into view. Reduced motion shows the screenshots in a regular list. The trace pairs source and array state side by side, then stacks the array, controls, and source at 47rem.

As the visitor scrolls, the workspace settles into position, the Desktop IDE capture glides into its frame, and the trace reveals within its frame. Feature rows enter in short staggered sequences. Browsers without scroll timelines play each entrance once.

## Elevation & Depth

Thin rules separate workspace panes. The sage field frames the 3D map, whose file nodes and import links carry the depth. The trace uses an inset oxblood field behind the array.

## Shapes

Controls have a 4px radius. The installer uses a 6px radius. The hero workspace, screenshot stack, and trace workbench use 12px.

## Components

- **Workspace.** The toolbar switches between Code map and Desktop IDE. The file finder, 2D and 3D views, and inspector share selection. The 3D graph turns as it enters the viewport. Dragging or using the rotation controls takes over from scroll. Selection adds a brief ring and sends staggered pulses along the connected imports. The 2D view remains usable when WebGL is unavailable.
- **Gallery.** The Desktop IDE view and gallery use published Compile media. The gallery includes the project editor at 00:08, the DSA Explainer at 00:25, and the agent workspace at 00:34 from the recorded demo, alongside the existing screenshots. Each card preserves the source proportions and has an enlarge control.
- **Execution trace.** The workbench follows the demo’s `sortRoutes` example with `[8, 3, 6, 2, 5]`. Each computed step synchronizes the highlighted source line, array state, and variable readout. The bars rise on first entry, and advancing through a copy moves a marker from the source bar to the destination. The controls support play, pause, reset, one-step navigation, and scrubbing. A 2D bar view shows the same state when 3D is unavailable.

## Do's and Don'ts

- Keep the 2D view fully useful.
- Use actual source to ground file names and import relationships.
- Show the workspace and its tools with real product captures.
- Honor reduced motion by removing scroll entrances and map pulses, and making graph and bar transitions immediate.
