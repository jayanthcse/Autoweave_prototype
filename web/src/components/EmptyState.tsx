import React from 'react'
import { Button } from './ui/button'

export const EmptyState: React.FC = () => {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="text-xl font-semibold">Start by generating a draft</div>
        <div className="text-sm text-muted-foreground">Describe your workflow at the top and click "Generate Draft".</div>
        <div className="text-xs text-muted-foreground">Or drag nodes from the palette to begin.</div>
      </div>
    </div>
  )
}
