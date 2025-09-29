import { useEffect, useState } from 'react'
import { Button } from './components/ui/button'
import { Palette } from './components/Palette'
import { Properties } from './components/Properties'
import { Canvas } from './components/Canvas'
import { useWorkflowStore } from './store/useWorkflowStore'
import { selectors } from './store/useWorkflowStore'
import { PreviewDrawer } from './components/PreviewDrawer'
import { Gallery } from './components/Gallery'
import { downloadText } from './lib/download'
import { useToast } from './components/ui/toast'
import { Onboarding } from './components/Onboarding'
import { EmptyState } from './components/EmptyState'

export default function App() {
  const { templates, fetchTemplates, setWorkflowFromServer } = useWorkflowStore()
  const selectedNode = useWorkflowStore(selectors.selectedNode)
  const { show } = useToast()
  const [instruction, setInstruction] = useState('summarize a PDF and email me')
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const workflow = useWorkflowStore((s) => s.workflow)
  const setValidationIssues = useWorkflowStore((s) => s.setValidationIssues)
  const clearValidationIssues = useWorkflowStore((s) => s.clearValidationIssues)
  const setPreview = useWorkflowStore((s) => s.setPreview)

  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  const handleDraft = async () => {
    setLoading(true)
    try {
      const res = await fetch(import.meta.env.VITE_API_URL + '/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: instruction })
      })
      const data = await res.json()
      setWorkflowFromServer(data)
      show({ title: 'Draft Generated', description: 'A draft workflow has been created.', variant: 'success' })
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'json' | 'yaml') => {
    if (!workflow) return
    const res = await fetch(import.meta.env.VITE_API_URL + '/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workflow)
    })
    const data = await res.json()
    const baseName = (workflow.name || 'workflow').toLowerCase().replace(/\s+/g, '-')
    if (format === 'json') {
      downloadText(`${baseName}.json`, JSON.stringify(data.json, null, 2))
    } else {
      downloadText(`${baseName}.yaml`, data.yaml)
    }
    show({ title: 'Workflow Exported', description: `Saved ${format.toUpperCase()} file.`, variant: 'success' })
  }

  const handleValidate = async () => {
    if (!workflow) return
    setValidating(true)
    try {
      const res = await fetch(import.meta.env.VITE_API_URL + '/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow })
      })
      const data = await res.json()
      const map: Record<string, string[]> = {}
      for (const issue of data.issues || []) {
        const id = issue.node_id
        map[id] = map[id] || []
        map[id].push(issue.message)
      }
      setValidationIssues(map)
      if ((data.issues || []).length === 0) {
        show({ title: 'Validation Passed', description: 'No issues found.', variant: 'success' })
      } else {
        show({ title: 'Validation Found Issues', description: `${data.issues.length} issue(s) found.`, variant: 'error' })
      }
    } finally {
      setValidating(false)
    }
  }

  const handlePreview = async () => {
    if (!workflow) return
    setPreviewing(true)
    try {
      const res = await fetch(import.meta.env.VITE_API_URL + '/execute/dryrun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow })
      })
      const data = await res.json()
      setPreview(data.logs || [], data.token_estimate || 0, true)
      show({ title: 'Preview Ready', description: `Estimated tokens: ${data.token_estimate || 0}`, variant: 'success' })
    } finally {
      setPreviewing(false)
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col">
      <header className="border-b p-3 flex gap-2 items-center header-gradient text-white shadow">
        <h1 className="text-lg font-semibold drop-shadow">AutoWeave</h1>
        <input
          className="flex-1 rounded-md px-3 py-2 bg-white/90 text-slate-800 placeholder-slate-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-white/60"
          placeholder="Describe your workflow (e.g., summarize a PDF and email me)"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
        />
        <Button onClick={handleDraft} disabled={loading}>{loading ? 'Generating…' : 'Generate Draft'}</Button>
        <Button variant="secondary" onClick={handleValidate} disabled={!workflow || validating}>{validating ? 'Validating…' : 'Validate Workflow'}</Button>
        <Button variant="ghost" onClick={handlePreview} disabled={!workflow || previewing}>{previewing ? 'Previewing…' : 'Preview Workflow'}</Button>
        <Button variant="ghost" onClick={() => handleExport('json')} disabled={!workflow}>Export JSON</Button>
        <Button variant="ghost" onClick={() => handleExport('yaml')} disabled={!workflow}>Export YAML</Button>
      </header>
      <div className="border-b p-3 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50">
        <Onboarding />
      </div>
      <div className="flex flex-1 min-h-0">
        <aside className="w-72 border-r p-3 overflow-auto space-y-4 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <h2 className="font-medium mb-2">Palette</h2>
          <div className="space-y-2">
            <Palette templates={templates} />
          </div>
          <div className="h-px bg-border" />
          <h2 className="font-medium">Demo Gallery</h2>
          <Gallery onSelect={(wf) => setWorkflowFromServer(wf)} />
        </aside>
        <main className="flex-1 bg-grid">
          {workflow ? <Canvas /> : <EmptyState />}
        </main>
        <aside className="w-80 border-l p-3 overflow-auto bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <h2 className="font-medium mb-2">Properties</h2>
          <Properties node={selectedNode} />
        </aside>
      </div>
      <PreviewDrawer />
    </div>
  )
}
