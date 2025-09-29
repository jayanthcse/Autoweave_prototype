import React, { useMemo, useCallback } from 'react'
import ReactFlow, {
  Background,
  MiniMap,
  Controls,
  Node as RFNode,
  Edge as RFEdge,
  useEdgesState,
  useNodesState,
  ReactFlowProvider,
  useReactFlow,
  addEdge as rfAddEdge,
  Connection,
  OnSelectionChangeParams,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useWorkflowStore } from '../store/useWorkflowStore'
import { Template } from '../types'
import { BasicNode } from './BasicNode'

function parseEndpoint(s: string) {
  const [id, handle] = s.split('.')
  return { id, handle }
}

const nodeTypes = { basic: BasicNode }

const CanvasInner: React.FC = () => {
  const workflow = useWorkflowStore((s) => s.workflow)
  const positions = useWorkflowStore((s) => s.positions)
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode)
  const setNodePosition = useWorkflowStore((s) => s.setNodePosition)
  const addNodeAtFromTemplate = useWorkflowStore((s) => s.addNodeAtFromTemplate)
  const addEdgeToStore = useWorkflowStore((s) => s.addEdge)
  const setEdgesFromRF = useWorkflowStore((s) => s.setEdgesFromRF)
  const validationIssues = useWorkflowStore((s) => s.validationIssues)

  const { project } = useReactFlow()

  const initialNodes = useMemo<RFNode[]>(() => {
    if (!workflow) return []
    return workflow.nodes.map((n) => ({
      id: n.id,
      position: positions[n.id] || { x: 100, y: 100 },
      data: { label: n.label, hasError: Boolean(validationIssues[n.id]?.length) },
      type: 'basic',
    }))
  }, [workflow, positions, validationIssues])

  const initialEdges = useMemo<RFEdge[]>(() => {
    if (!workflow) return []
    return workflow.edges.map((e) => {
      const src = parseEndpoint(e.source)
      const tgt = parseEndpoint(e.target)
      return {
        id: e.id,
        source: src.id,
        target: tgt.id,
        sourceHandle: src.handle,
        targetHandle: tgt.handle,
      }
    })
  }, [workflow])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, _onEdgesChange] = useEdgesState(initialEdges)

  const onNodeDragStop = useCallback((_: any, node: RFNode) => {
    setNodePosition(node.id, node.position)
  }, [setNodePosition])

  const onSelectionChange = useCallback((params: OnSelectionChangeParams) => {
    const first = params?.nodes?.[0]
    setSelectedNode(first?.id || null)
  }, [setSelectedNode])

  const onConnect = useCallback((connection: Connection) => {
    // Reflect in RF and store. Use default handles 'out'/'in' in the AWEdge schema.
    const newEdge: RFEdge = { id: crypto.randomUUID(), ...connection } as RFEdge
    setEdges((eds) => rfAddEdge(connection, eds))
    if (connection.source && connection.target) {
      const aw = {
        id: newEdge.id,
        source: `${connection.source}.out`,
        target: `${connection.target}.in`,
      }
      addEdgeToStore(aw)
    }
  }, [setEdges, addEdgeToStore])

  const onEdgesChange = useCallback((changes: any) => {
    // apply changes locally then sync to store as AWEdge list
    setEdges((eds) => {
      // React Flow util not used for brevity; we can recompute set after applying minimal changes
      // Delegate to internal handler by recreating edges from current state if needed
      const next = [...eds]
      // naive: if change is remove, filter by id
      changes?.forEach((c: any) => {
        if (c.type === 'remove') {
          const idx = next.findIndex((e) => e.id === c.id)
          if (idx >= 0) next.splice(idx, 1)
        }
      })
      // sync to store
      setEdgesFromRF(next.map((e) => ({ id: e.id, source: `${e.source}.out`, target: `${e.target}.in` })))
      return next
    })
  }, [setEdges, setEdgesFromRF])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    const data = event.dataTransfer.getData('application/autoweave-template')
    if (!data) return
    const tpl = JSON.parse(data) as Template
    const bounds = (event.target as Element).getBoundingClientRect()
    const position = project({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
    addNodeAtFromTemplate(tpl, position)
  }, [project, addNodeAtFromTemplate])

  // keep local RF nodes in sync if workflow changes
  React.useEffect(() => {
    setNodes(initialNodes)
    setEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setEdges])

  return (
    <ReactFlow
      nodeTypes={nodeTypes}
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeDragStop={onNodeDragStop}
      onSelectionChange={onSelectionChange}
      onConnect={onConnect}
      onDrop={onDrop}
      onDragOver={onDragOver}
      fitView
    >
      <MiniMap />
      <Controls />
      <Background />
    </ReactFlow>
  )
}

export const Canvas: React.FC = () => (
  <ReactFlowProvider>
    <CanvasInner />
  </ReactFlowProvider>
)
