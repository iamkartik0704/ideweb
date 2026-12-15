// A curated subset of imports in Compile's Wails renderer.
export const files = [
  {
    id: 'app', name: 'App.jsx', path: 'App.jsx', kind: 'Workspace shell',
    at: [0, -2.5], flat: [50, 16], imports: ['editor', 'visualizer', 'terminal', 'explainer', 'store'],
    detail: 'Connects the editor, agent, terminal, and workspace tools in the desktop window.',
    excerpt: "import { CodeEditor } from './components/CodeEditor'",
  },
  {
    id: 'editor', name: 'CodeEditor.jsx', path: 'components/CodeEditor.jsx', kind: 'Editor',
    at: [-2.45, -0.85], flat: [26, 37], imports: ['context', 'store'],
    detail: 'Hosts Monaco and places proposed edits and diffs alongside the active file.',
    excerpt: "import { ContextInspector } from './ContextInspector'",
  },
  {
    id: 'visualizer', name: 'CodebaseVisualizer.jsx', path: 'components/CodebaseVisualizer.jsx', kind: 'Project navigation',
    at: [2.5, -1.05], flat: [73, 34], imports: [],
    detail: 'Maps dependencies in a project and opens files selected in its 2D and 3D views.',
    excerpt: "import ForceGraph3D from 'react-force-graph-3d'",
  },
  {
    id: 'explainer', name: 'DSAExplainer.jsx', path: 'components/DSAExplainer.jsx', kind: 'Execution trace',
    at: [0, 0.05], flat: [49, 52], imports: [],
    detail: 'Steps through an algorithm trace so you can see the active line and variable values.',
    excerpt: "import { PlaybackControls } from './dsa/PlaybackControls'",
  },
  {
    id: 'terminal', name: 'TerminalPanel.jsx', path: 'components/TerminalPanel.jsx', kind: 'Terminal',
    at: [2.8, 1.65], flat: [77, 67], imports: ['store'],
    detail: 'Keeps a terminal and its output inside the desktop workspace.',
    excerpt: "import { useAppStore } from '../store/appStore'",
  },
  {
    id: 'context', name: 'ContextInspector.jsx', path: 'components/ContextInspector.jsx', kind: 'Agent context',
    at: [-2.72, 1.75], flat: [23, 67], imports: [],
    detail: 'Shows the context prepared from a file before it is sent to a model.',
    excerpt: 'export function ContextInspector({ isOpen, onClose, originalCode, filePath })',
  },
  {
    id: 'store', name: 'appStore.js', path: 'store/appStore.js', kind: 'Shared state',
    at: [0.1, 2.6], flat: [50, 85], imports: [],
    detail: 'Holds shared preferences and workspace state used across the editor.',
    excerpt: 'export const useAppStore = create(',
  },
]

export const byId = Object.fromEntries(files.map((file) => [file.id, file]))
export const edges = files.flatMap((file) => file.imports.map((target) => [file.id, target]))
