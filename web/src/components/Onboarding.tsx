import React from 'react'

export const Onboarding: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm">
      <Step title="1. Node Palette" desc="Pick building blocks and drag them onto the canvas." />
      <Step title="2. Canvas" desc="Arrange nodes, connect with edges to define flow." />
      <Step title="3. Properties" desc="Select a node to edit its parameters on the right." />
      <Step title="4. Preview" desc="Use Preview to dry-run and view step logs + token estimate." />
      <Step title="5. Export" desc="Export to JSON/YAML compatible with LangChain mapping." />
    </div>
  )
}

const Step: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div className="rounded-md border bg-white/60 p-3">
    <div className="font-medium">{title}</div>
    <div className="text-muted-foreground text-xs mt-1">{desc}</div>
  </div>
)
