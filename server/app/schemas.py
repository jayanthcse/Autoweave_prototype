from typing import List, Optional
from pydantic import BaseModel, Field, model_validator


class Edge(BaseModel):
    id: str
    source: str  # convention: nodeId or nodeId.outputName
    target: str  # convention: nodeId or nodeId.inputName


class Node(BaseModel):
    id: str
    type: str
    label: str
    params: dict = Field(default_factory=dict)
    inputs: List[str] = Field(default_factory=list)
    outputs: List[str] = Field(default_factory=list)


class Workflow(BaseModel):
    id: str
    name: str
    nodes: List[Node]
    edges: List[Edge]


class InterpretRequest(BaseModel):
    # Accept either `text` (preferred) or legacy `instruction` for compatibility
    text: Optional[str] = None
    instruction: Optional[str] = Field(default=None)

    @model_validator(mode="after")
    def ensure_text(cls, values):  # type: ignore[no-untyped-def]
        if not values.text and values.instruction:
            values.text = values.instruction
        if not values.text:
            raise ValueError("'text' is required (or provide legacy 'instruction')")
        return values


class InterpretResponse(Workflow):
    rationale: Optional[str] = None


class ExportResult(BaseModel):
    yaml: str
    json: dict


# Validation endpoints
class ValidateRequest(BaseModel):
    workflow: Workflow


class ValidateIssue(BaseModel):
    node_id: str
    message: str
    type: str = "error"


class ValidateResponse(BaseModel):
    valid: bool
    issues: List[ValidateIssue] = Field(default_factory=list)


# Dry-run/preview endpoints
class DryRunRequest(BaseModel):
    workflow: Workflow


class DryRunLog(BaseModel):
    step: int
    node_id: Optional[str] = None
    message: str


class DryRunResponse(BaseModel):
    logs: List[DryRunLog]
    token_estimate: int
