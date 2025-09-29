import React from 'react'
import { Handle, Position } from 'reactflow'

export const BasicNode: React.FC<{ data: { label: string; hasError?: boolean } }> = ({ data }) => {
  const borderClass = data.hasError ? 'border-red-500' : 'border'
  return (
    <div className={`rounded-md ${borderClass} bg-white text-foreground shadow px-3 py-2`}
      title={data.hasError ? 'Validation error' : undefined}
    >
      <div className="text-sm font-medium">{data.label}</div>
      <Handle type="target" id="in" position={Position.Left} />
      <Handle type="source" id="out" position={Position.Right} />
    </div>
  )
}
