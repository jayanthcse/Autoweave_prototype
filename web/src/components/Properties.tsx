import React from 'react'
import { AWNode } from '../types'
import { useWorkflowStore } from '../store/useWorkflowStore'

export const Properties: React.FC<{ node: AWNode | null }> = ({ node }) => {
  const updateNodeParams = useWorkflowStore((s) => s.updateNodeParams)

  if (!node) {
    return <div className="text-sm text-muted-foreground">Select a node to edit its parameters.</div>
  }

  const params = node.params || {}

  const handleChange = (key: string, value: string) => {
    const next = { ...params, [key]: value }
    updateNodeParams(node.id, next)
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm font-medium">{node.label}</div>
        <div className="text-xs text-muted-foreground">{node.type}</div>
      </div>

      <div className="space-y-2">
        {Object.keys(params).length === 0 && (
          <div className="text-xs text-muted-foreground">No params yet. They will appear here when generated or added.</div>
        )}
        {Object.entries(params).map(([k, v]) => (
          <div key={k} className="grid grid-cols-3 gap-2 items-center">
            <label className="text-xs text-muted-foreground">{k}</label>
            <input
              className="col-span-2 border rounded-md px-2 py-1 text-sm"
              value={String(v)}
              onChange={(e) => handleChange(k, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
