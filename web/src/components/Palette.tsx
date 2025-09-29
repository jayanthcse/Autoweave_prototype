import React from 'react'
import { Template } from '../types'
import { Button } from './ui/button'
import { useWorkflowStore } from '../store/useWorkflowStore'

export const Palette: React.FC<{ templates: Template[] }> = ({ templates }) => {
  const addNodeFromTemplate = useWorkflowStore((s) => s.addNodeFromTemplate)

  const onDragStart = (event: React.DragEvent, tpl: Template) => {
    event.dataTransfer.setData('application/autoweave-template', JSON.stringify(tpl))
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="space-y-2">
      {templates?.length ? (
        templates.map((t) => (
          <div
            key={t.type}
            className="flex items-center justify-between border rounded-md p-2 cursor-grab"
            draggable
            onDragStart={(e) => onDragStart(e, t)}
          >
            <div>
              <div className="font-medium text-sm">{t.label}</div>
              <div className="text-xs text-muted-foreground">{t.type}</div>
            </div>
            <Button onClick={() => addNodeFromTemplate(t)}>Add</Button>
          </div>
        ))
      ) : (
        <div className="text-sm text-muted-foreground">No templates loaded.</div>
      )}
    </div>
  )
}
