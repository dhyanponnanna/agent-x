
import json
import ollama

from app.core.config import settings
from app.agents.schemas import TaskPlan


client = ollama.AsyncClient(
    host=settings.OLLAMA_HOST
)


async def generate_task_plan(user_request: str) -> TaskPlan:

    schema = TaskPlan.model_json_schema()

    response = await client.chat(
        model=settings.OLLAMA_MODEL,
        messages=[
            {
                "role": "system",
                "content": """
                You are AgentX, an intelligent autonomous
                browser assistant.

                Convert user requests into structured execution plans.

                Rules:
                1. Understand the user's objective.
                2. Break the objective into logical steps.
                3. Identify missing information.
                4. Mark consequential actions as requiring approval.
                5. Never claim that a website was visited.
                6. Never claim a booking was completed.
                7. Never invent prices or availability.
                8. Never execute payments or submissions.
                9. Return only information supported by the request.
                """
            },
            {
                "role": "user",
                "content": user_request
            }
        ],
        format=schema,
        options={
            "temperature": 0.2
        }
    )

    content = response["message"]["content"]

    try:
        plan_data = json.loads(content)
        return TaskPlan.model_validate(plan_data)

    except (json.JSONDecodeError, ValueError) as error:
        raise ValueError(
            "Ollama returned an invalid task plan."
        ) from error
