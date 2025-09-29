import React, { useEffect, useState } from 'react'
import { Workflow } from '../types'
import { Button } from './ui/button'

export const Gallery: React.FC<{ onSelect: (wf: Workflow) => void }> = ({ onSelect }) => {
  const [items, setItems] = useState<Workflow[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      try {
        const res = await fetch(import.meta.env.VITE_API_URL + '/projects')
        const data = await res.json()
        setItems(data.projects || [])
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  if (loading) return <div className="text-sm text-muted-foreground">Loading…</div>

  return (
    <div className="space-y-2">
      {items.map((wf) => (
        <div key={wf.id} className="border rounded-md p-2">
          <div className="text-sm font-medium">{wf.name}</div>
          <div className="text-xs text-muted-foreground">{wf.nodes.length} nodes • {wf.edges.length} edges</div>
          <div className="mt-2">
            <Button variant="secondary" onClick={() => onSelect(wf)}>Load</Button>
          </div>
        </div>
      ))}
      {!items.length && <div className="text-sm text-muted-foreground">No demos available.</div>}
    </div>
  )
}
