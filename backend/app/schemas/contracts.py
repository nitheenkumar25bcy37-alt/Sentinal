from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=240)]
Body = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=3000)]
Scale = Annotated[int, Field(strict=True, ge=1, le=5)]

class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

class Project(Input):
    name: Text
    description: Body
    assets: list[Text] = Field(max_length=40)
    goals: list[Text] = Field(max_length=40)

class Requirement(Input):
    title: Text
    category: Text
    rationale: Body

class Suggestions(Input):
    items: list[Requirement] = Field(min_length=1, max_length=8)

class Generate(Input):
    use_ai: bool = False

class Node(Input):
    id: UUID
    name: Text
    kind: Literal["Client","Service","Database","External","Queue"]
    x: float = Field(ge=-100000, le=100000)
    y: float = Field(ge=-100000, le=100000)

class Edge(Input):
    id: UUID
    source: UUID
    target: UUID
    label: Text

class Diagram(Input):
    version: int = Field(ge=0)
    nodes: list[Node] = Field(max_length=100)
    edges: list[Edge] = Field(max_length=300)

    @model_validator(mode="after")
    def valid(self):
        ids = {n.id for n in self.nodes}
        if len(ids)!=len(self.nodes) or len({e.id for e in self.edges})!=len(self.edges):
            raise ValueError("Duplicate identifier")
        if any(e.source not in ids or e.target not in ids for e in self.edges):
            raise ValueError("Unknown endpoint")
        return self

class Decision(Input):
    status: Literal["Confirmed","Dismissed","Pending"]
    notes: Body

class Risk(Input):
    title: Text
    review_id: UUID
    likelihood: Scale
    impact: Scale
    requirement_ids: list[UUID] = Field(max_length=100)

class Task(Input):
    title: Text
    risk_id: UUID
    assignee: Text
    due: date | None = None
    status: Literal["Open","In progress"] = "Open"

class Evidence(Input):
    note: Body

class Record(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: UUID
    display_id: str
    created_at: datetime

class ProjectRecord(Record):
    name: str
    description: str
    version: int
    assets: list[str]
    goals: list[str]

class Summary(BaseModel):
    requirements: int
    approved: int
    pending: int
    confirmed: int
    risks: int
    closed: int
    tasks: int
    severity: dict[str,int]

class Narrative(Input):
    summary: Body

class ReportInput(Input):
    summary: Body | None = None
