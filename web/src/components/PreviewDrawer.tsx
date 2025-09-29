import React from 'react'
import { useWorkflowStore } from '../store/useWorkflowStore'
import { Button } from './ui/button'

export const PreviewDrawer: React.FC = () => {
  const open = useWorkflowStore((s) => s.previewOpen)
  const logs = useWorkflowStore((s) => s.previewLogs)
  const tokens = useWorkflowStore((s) => s.previewTokenEstimate)
  const setPreview = useWorkflowStore((s) => s.setPreview)

  if (!open) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg max-h-[40vh]">
      <div className="p-3 flex items-center justify-between">
        <div className="font-medium">Preview Logs</div>
        <div className="text-sm text-muted-foreground">Token estimate: {tokens}</div>
        <Button variant="ghost" onClick={() => setPreview([], 0, false)}>Close</Button>
      </div>
      <div className="p-3 overflow-auto h-[32vh] space-y-2 text-sm">
        {logs && logs.length ? (
          logs.map((l, idx) => (
            <div key={idx} className="border rounded-md p-2">
              <div className="text-xs text-muted-foreground">Step {l.step}{l.node_id ? ` • Node ${l.node_id}` : ''}</div>
              <div>{l.message}</div>
            </div>
          ))
        ) : (
          <div className="text-muted-foreground">No logs.</div>
        )}
      </div>
    </div>
  )
}
