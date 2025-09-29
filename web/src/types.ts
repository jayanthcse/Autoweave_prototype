export type Template = { type: string; label: string }

export type NodeParams = Record<string, any>

export type AWNode = {
  id: string
  type: string
  label: string
  params: NodeParams
  inputs: string[]
  outputs: string[]
}

export type AWEdge = {
  id: string
  source: string // e.g., "nodeId.port"
  target: string // e.g., "nodeId.port"
}

export type Workflow = {
  id: string
  name: string
  nodes: AWNode[]
  edges: AWEdge[]
}
