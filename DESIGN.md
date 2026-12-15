---
name: Compile
description: A desktop IDE landing page centered on a navigable dependency map.
colors:
  ground: "#121820"
  surface: "#18212d"
  raised: "#222e3e"
  ink: "#f4f1e9"
  muted: "#aebacc"
  line: "#334154"
  signal: "#f1c37d"
  signal-ink: "#2f2316"
  primary-hover: "#ffe0aa"
  map-shell: "#141e2a"
  map-ground: "#101822"
  map-inspector: "#17212e"
  map-rule: "#344458"
  map-link: "#f0ba62"
typography:
  display:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(3.2rem, 6.55vw, 6.5rem)"
    fontWeight: 630
    lineHeight: 0.97
    letterSpacing: "-0.05em"
  headline:
    fontFamily: '"Archivo Variable", system-ui, sans-serif'
    fontSize: "clamp(2.35rem, 4.8vw, 4.35rem)"
    fontWeight: 640
    lineHeight: 1.02
    letterSpacing: "-0.039em"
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
    fontSize: "0.68rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "4px"
  panel: "6px"
  media: "8px"
spacing:
  page-gutter: "clamp(1.15rem, 4.4vw, 4.5rem)"
  page-max: "82rem"
  hero-gap: "clamp(1.65rem, 3vw, 2.7rem)"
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
  code-map:
    backgroundColor: "{colors.map-shell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.media}"
  screenshot-frame:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.media}"
  installer-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
---

# Design system for Compile

## Overview

Visitors can inspect a small dependency map based on Compile’s desktop source. The live map leads into an editor tour made from product screenshots.

## Colors

Midnight slate separates page, instrument, and inspector. Amber marks the download action, selected file, and connected imports. Unselected files and imports use muted blue-gray.

## Typography

Archivo Variable carries headings and interface text. JetBrains Mono Variable identifies file labels, source excerpts, and graph metadata.

## Layout

A split introduction sits above a full-width map. The file inspector sits beside the map on desktop and below it at 52rem. At 40rem the map shows short visible labels while retaining accessible file names.

## Components

The same file selection drives the 3D scene, 2D diagram, and inspector. The 3D view renders as needed and uses immediate camera and tile changes when reduced motion is preferred. The 2D map remains usable when WebGL is unavailable.
