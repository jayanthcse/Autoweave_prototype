import { create } from 'zustand'
import { Template, Workflow, AWNode, AWEdge } from '../types'

type Position = { x: number; y: number }

type State = {
  templates: Template[]
  workflow: Workflow | null
  selectedNodeId: string | null
  positions: Record<string, Position>
  validationIssues: Record<string, string[]>
  previewLogs: { step: number; node_id?: string; message: string }[]
  previewOpen: boolean
  previewTokenEstimate: number
}

type Actions = {
  fetchTemplates: () => Promise<void>
  setWorkflowFromServer: (wf: Workflow) => void
  addNodeFromTemplate: (tpl: Template) => void
  addNodeAtFromTemplate: (tpl: Template, pos: Position) => void
  setSelectedNode: (id: string | null) => void
  updateNodeParams: (id: string, params: Record<string, any>) => void
  setNodePosition: (id: string, pos: Position) => void
  addEdge: (edge: AWEdge) => void
  setEdgesFromRF: (edges: AWEdge[]) => void
  setValidationIssues: (issues: Record<string, string[]>) => void
  clearValidationIssues: () => void
  setPreview: (logs: { step: number; node_id?: string; message: string }[], token: number, open: boolean) => void
}

export const useWorkflowStore = create<State & Actions>((set, get) => ({
  templates: [],
  workflow: null,
  selectedNodeId: null,
  positions: {},
  validationIssues: {},
  previewLogs: [],
  previewOpen: false,
  previewTokenEstimate: 0,

  fetchTemplates: async () => {
    const res = await fetch(import.meta.env.VITE_API_URL + '/templates')
    const data = await res.json()
    set({ templates: data.nodes || [] })
  },

  setWorkflowFromServer: (wf) => {
    const positions: Record<string, Position> = {}
    wf.nodes.forEach((n, i) => (positions[n.id] = { x: 100 + i * 220, y: 150 }))
    set({ workflow: wf, positions })
  },

  addNodeFromTemplate: (tpl) => {
    const wf = get().workflow || { id: 'draft', name: 'Draft', nodes: [], edges: [] }
    const id = crypto.randomUUID()
    const node: AWNode = {
      id,
      type: tpl.type,
      label: tpl.label,
      params: {},
      inputs: [],
      outputs: [],
    }
    const newWf: Workflow = { ...wf, nodes: [...wf.nodes, node] }
    const positions = { ...get().positions, [id]: { x: 120, y: 120 } }
    set({ workflow: newWf, positions })
  },

  addNodeAtFromTemplate: (tpl, pos) => {
    const wf = get().workflow || { id: 'draft', name: 'Draft', nodes: [], edges: [] }
    const id = crypto.randomUUID()
    const node: AWNode = {
      id,
      type: tpl.type,
      label: tpl.label,
      params: {},
      inputs: [],
      outputs: [],
    }
    const newWf: Workflow = { ...wf, nodes: [...wf.nodes, node] }
    const positions = { ...get().positions, [id]: pos }
    set({ workflow: newWf, positions })
  },

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  updateNodeParams: (id, params) => {
    const wf = get().workflow
    if (!wf) return
    const nodes = wf.nodes.map((n) => (n.id === id ? { ...n, params } : n))
    set({ workflow: { ...wf, nodes } })
  },

  setNodePosition: (id, pos) => set({ positions: { ...get().positions, [id]: pos } }),

  addEdge: (edge) => {
    const wf = get().workflow
    if (!wf) return
    // prevent duplicates
    if (wf.edges.find((e) => e.source === edge.source && e.target === edge.target)) return
    set({ workflow: { ...wf, edges: [...wf.edges, edge] } })
  },

  setEdgesFromRF: (edges) => {
    const wf = get().workflow
    if (!wf) return
    set({ workflow: { ...wf, edges } })
  },

  setValidationIssues: (issues) => set({ validationIssues: issues }),
  clearValidationIssues: () => set({ validationIssues: {} }),
  setPreview: (logs, token, open) => set({ previewLogs: logs, previewTokenEstimate: token, previewOpen: open }),
}))

export const selectors = {
  selectedNode: (s: State) => s.workflow?.nodes.find((n) => n.id === s.selectedNodeId) || null,
}
