
from typing import TypedDict, Any

from langgraph.graph import StateGraph, START, END

from app.agents.planner import generate_task_plan


class PlanningState(TypedDict):
    user_request: str
    plan: dict[str, Any] | None


async def planning_node(state: PlanningState):

    plan = await generate_task_plan(
        state["user_request"]
    )

    return {
        "plan": plan.model_dump()
    }


def build_planning_graph():

    workflow = StateGraph(PlanningState)

    workflow.add_node(
        "generate_plan",
        planning_node
    )

    workflow.add_edge(
        START,
        "generate_plan"
    )

    workflow.add_edge(
        "generate_plan",
        END
    )

    return workflow.compile()


planning_graph = build_planning_graph()
