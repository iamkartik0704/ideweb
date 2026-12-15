// A curated subset of imports in Compile's Wails renderer.
export const files = [
  {
    id: 'app', name: 'App.jsx', path: 'App.jsx', kind: 'Workspace shell',
    at: [50, 20, 0.5], flat: [50, 18], imports: ['editor', 'visualizer', 'terminal', 'explainer', 'store'],
    detail: 'Connects the editor, agent, terminal, and workspace tools in the desktop window.',
    excerpt: "import { CodeEditor } from './components/CodeEditor'",
  },
  {
    id: 'editor', name: 'CodeEditor.jsx', short: 'Editor', path: 'components/CodeEditor.jsx', kind: 'Editor',
    at: [25, 43, 1.15], flat: [25, 38], imports: ['context', 'store'],
    detail: 'Hosts Monaco and places proposed edits and diffs alongside the active file.',
    excerpt: "import { ContextInspector } from './ContextInspector'",
  },
  {
    id: 'visualizer', name: 'CodebaseVisualizer.jsx', short: 'Map', path: 'components/CodebaseVisualizer.jsx', kind: 'Project navigation',
    at: [79, 20, -0.9], flat: [78, 34], imports: [],
    detail: 'Maps dependencies in a project and opens files selected in its 2D and 3D views.',
    excerpt: "import ForceGraph3D from 'react-force-graph-3d'",
  },
  {
    id: 'explainer', name: 'DSAExplainer.jsx', short: 'Explainer', path: 'components/DSAExplainer.jsx', kind: 'Execution trace',
    at: [65, 55, 1.4], flat: [62, 52], imports: ['playback', 'canvas', 'code'],
    detail: 'Steps through an algorithm trace so you can see the active line and variable values.',
    excerpt: "import { PlaybackControls } from './dsa/PlaybackControls'",
  },
  {
    id: 'terminal', name: 'TerminalPanel.jsx', short: 'Terminal', path: 'components/TerminalPanel.jsx', kind: 'Terminal',
    at: [18, 19, -1.4], flat: [20, 19], imports: ['store'],
    detail: 'Keeps a terminal and its output inside the desktop workspace.',
    excerpt: "import { useAppStore } from '../store/appStore'",
  },
  {
    id: 'context', name: 'ContextInspector.jsx', short: 'Context', path: 'components/ContextInspector.jsx', kind: 'Agent context',
    at: [15, 72, -0.7], flat: [16, 66], imports: [],
    detail: 'Shows the context prepared from a file before it is sent to a model.',
    excerpt: 'export function ContextInspector({ isOpen, onClose, originalCode, filePath })',
  },
  {
    id: 'store', name: 'appStore.js', short: 'Store', path: 'store/appStore.js', kind: 'Shared state',
    at: [43, 66, -1.05], flat: [38, 63], imports: [],
    detail: 'Holds shared preferences and workspace state used across the editor.',
    excerpt: 'export const useAppStore = create(',
  },
  {
    id: 'playback', name: 'PlaybackControls.jsx', short: 'Playback', path: 'components/dsa/PlaybackControls.jsx', kind: 'Trace playback',
    at: [53, 87, 0.2], flat: [47, 85], imports: [],
    detail: 'Moves through the captured trace one step at a time or plays it at a chosen speed.',
    excerpt: 'export function PlaybackControls({',
  },
  {
    id: 'canvas', name: 'VisualizationCanvas.jsx', short: 'Canvas', path: 'components/dsa/VisualizationCanvas.jsx', kind: 'Trace visualization',
    at: [85, 81, 0.8], flat: [78, 85], imports: [],
    detail: 'Draws arrays, trees, graphs, and linked lists from the current trace frame.',
    excerpt: 'const state = frame.dataStructureState',
  },
  {
    id: 'code', name: 'CodePane.jsx', short: 'Source', path: 'components/dsa/CodePane.jsx', kind: 'Trace source',
    at: [88, 50, -1.8], flat: [87, 62], imports: [],
    detail: 'Displays the source code and highlights the line being executed.',
    excerpt: "import Editor from '@monaco-editor/react'",
  },
]

export const byId = Object.fromEntries(files.map((file) => [file.id, file]))
export const edges = files.flatMap((file) => file.imports.map((target) => [file.id, target]))
