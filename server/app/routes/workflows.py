from fastapi import APIRouter
from ..schemas import (
    InterpretRequest,
    InterpretResponse,
    Node,
    Edge,
    Workflow,
    ExportResult,
    ValidateRequest,
    ValidateResponse,
    ValidateIssue,
    DryRunRequest,
    DryRunResponse,
)
import yaml

router = APIRouter()


@router.post("/interpret", response_model=InterpretResponse)
async def interpret(req: InterpretRequest):
    """
    NLP interpreter prototype: returns a hardcoded Workflow graph for
    "Summarize a PDF and email me". Accepts { text: string } (or legacy { instruction }).
    """
    nodes = [
        Node(
            id="pdf1",
            type="PDFLoader",
            label="Load PDF",
            inputs=[],
            outputs=["document"],
            params={"path": "example.pdf"},
        ),
        Node(
            id="sum1",
            type="Summarizer",
            label="Summarize",
            inputs=["document"],
            outputs=["summary"],
            params={"model": "gpt-4o-mini"},
        ),
        Node(
            id="email1",
            type="EmailSender",
            label="Email",
            inputs=["body"],
            outputs=[],
            params={"to": "you@example.com"},
        ),
    ]

    edges = [
        Edge(id="e1", source="pdf1.document", target="sum1.document"),
        Edge(id="e2", source="sum1.summary", target="email1.body"),
    ]

    return InterpretResponse(
        id="wf-1",
        name="Summarize PDF and Email",
        nodes=nodes,
        edges=edges,
        rationale=f"Drafted from instruction: {req.text}",
    )


@router.get("/templates")
async def templates():
    return {
        "nodes": [
            {"type": "PDFLoader", "label": "Load PDF"},
            {"type": "TextInput", "label": "Text Input"},
            {"type": "TextSplitter", "label": "Text Splitter"},
            {"type": "LLMCall", "label": "LLM Call"},
            {"type": "Summarizer", "label": "Summarize"},
            {"type": "Translator", "label": "Translate"},
            {"type": "EmailSender", "label": "Email"},
            {"type": "WebSearch", "label": "Web Search"},
        ]
    }


@router.post("/export", response_model=ExportResult)
async def export_workflow(workflow: Workflow):
    """
    Prototype exporter: convert Workflow to a simple LangChain-like config.
    We map each node to a tool entry with placeholder config and include edges.
    """
    tools = []
    for n in workflow.nodes:
        tools.append(
            {
                "id": n.id,
                "type": n.type,
                "label": n.label,
                "params": n.params or {},
                "inputs": n.inputs,
                "outputs": n.outputs,
                # placeholder mappings for LangChain-like runnable/tools
                "lc_tool": {
                    "name": n.type,
                    "config": {"placeholder": True},
                },
            }
        )

    connections = [
        {"id": e.id, "source": e.source, "target": e.target} for e in workflow.edges
    ]

    json_payload = {
        "workflow": {
            "id": workflow.id,
            "name": workflow.name,
            "tools": tools,
            "connections": connections,
            "runner": {
                "type": "langchain",
                "version": "prototype",
            },
        }
    }

    yaml_str = yaml.safe_dump(json_payload, sort_keys=False)
    return ExportResult(yaml=yaml_str, json=json_payload)


@router.post("/validate", response_model=ValidateResponse)
async def validate_workflow(req: ValidateRequest):
    wf = req.workflow
    issues: list[ValidateIssue] = []

    # Simple checks: missing params for known node types and unconnected ports (based on 'in'/'out' convention)
    outgoing = {e.source.split(".")[0] for e in wf.edges}
    incoming = {e.target.split(".")[0] for e in wf.edges}

    for n in wf.nodes:
        if n.type == "PDFLoader" and not n.params.get("path"):
            issues.append(ValidateIssue(node_id=n.id, message="Missing required param: path"))
        if n.type == "EmailSender" and not n.params.get("to"):
            issues.append(ValidateIssue(node_id=n.id, message="Missing required param: to"))
        # Unconnected inputs/outputs using naive default ports
        if n.id not in outgoing and n.outputs:
            issues.append(ValidateIssue(node_id=n.id, message="Node has no outgoing connection"))
        if n.id not in incoming and n.inputs:
            issues.append(ValidateIssue(node_id=n.id, message="Node has no incoming connection"))

    return ValidateResponse(valid=len(issues) == 0, issues=issues)


@router.post("/execute/dryrun", response_model=DryRunResponse)
async def execute_dryrun(req: DryRunRequest):
    wf = req.workflow
    logs = []
    total_tokens = 0
    for i, n in enumerate(wf.nodes, start=1):
        msg = f"Would execute {n.type} ({n.label}) with params: {n.params}"
        logs.append({"step": i, "node_id": n.id, "message": msg})
        # naive token estimate per node
        total_tokens += 50
    return DryRunResponse(logs=logs, token_estimate=total_tokens)


@router.get("/projects")
async def list_projects():
    # Three demo workflows
    demos = [
        {
            "id": "demo-1",
            "name": "PDF → Summarizer → Email",
            "nodes": [
                {"id": "pdf1", "type": "PDFLoader", "label": "Load PDF", "params": {"path": "example.pdf"}, "inputs": [], "outputs": ["document"]},
                {"id": "sum1", "type": "Summarizer", "label": "Summarize", "params": {"model": "gpt-4o-mini"}, "inputs": ["document"], "outputs": ["summary"]},
                {"id": "email1", "type": "EmailSender", "label": "Email", "params": {"to": "you@example.com"}, "inputs": ["body"], "outputs": []},
            ],
            "edges": [
                {"id": "e1", "source": "pdf1.document", "target": "sum1.document"},
                {"id": "e2", "source": "sum1.summary", "target": "email1.body"},
            ],
        },
        {
            "id": "demo-2",
            "name": "WebSearch → Summarize → Translate",
            "nodes": [
                {"id": "ws1", "type": "WebSearch", "label": "Web Search", "params": {"query": "latest AI news"}, "inputs": [], "outputs": ["results"]},
                {"id": "sum1", "type": "Summarizer", "label": "Summarize", "params": {"model": "gpt-4o-mini"}, "inputs": ["document"], "outputs": ["summary"]},
                {"id": "tr1", "type": "Translator", "label": "Translate", "params": {"to": "es"}, "inputs": ["text"], "outputs": ["translated"]},
            ],
            "edges": [
                {"id": "e1", "source": "ws1.results", "target": "sum1.document"},
                {"id": "e2", "source": "sum1.summary", "target": "tr1.text"},
            ],
        },
        {
            "id": "demo-3",
            "name": "TextInput → LLMCall → Email",
            "nodes": [
                {"id": "txt1", "type": "TextInput", "label": "Text Input", "params": {"text": "Draft a polite follow-up"}, "inputs": [], "outputs": ["text"]},
                {"id": "llm1", "type": "LLMCall", "label": "LLM Call", "params": {"model": "gpt-4o-mini"}, "inputs": ["prompt"], "outputs": ["completion"]},
                {"id": "email1", "type": "EmailSender", "label": "Email", "params": {"to": "you@example.com"}, "inputs": ["body"], "outputs": []},
            ],
            "edges": [
                {"id": "e1", "source": "txt1.text", "target": "llm1.prompt"},
                {"id": "e2", "source": "llm1.completion", "target": "email1.body"},
            ],
        },
    ]
    return {"projects": demos}
