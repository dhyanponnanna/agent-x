
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.workflows.planning_graph import planning_graph

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/tasks",
    tags=["Tasks"]
)


class TaskRequest(BaseModel):
    prompt: str = Field(min_length=5, max_length=3000)


@router.post("/plan")
async def create_task_plan(request: TaskRequest):

    try:
        result = await planning_graph.ainvoke({
            "user_request": request.prompt,
            "plan": None
        })

        return {
            "success": True,
            "plan": result["plan"]
        }

    except Exception as error:
        logger.exception("AgentX planning failed")

        raise HTTPException(
            status_code=502,
            detail=f"AI planning failed: {type(error).__name__}"
        ) from error
