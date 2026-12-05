
from pydantic import BaseModel, Field


class PlanStep(BaseModel):
    title: str = Field(description="Short name of the step")
    description: str = Field(description="What the agent should do")
    requires_approval: bool = Field(
        description="Whether this step needs user approval"
    )


class TaskPlan(BaseModel):
    title: str
    objective: str
    category: str
    steps: list[PlanStep]
    missing_information: list[str]
    safety_notes: list[str]
