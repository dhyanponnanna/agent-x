
const API_BASE_URL = "http://127.0.0.1:8000";

export interface PlanStep {
  title: string;
  description: string;
  requires_approval: boolean;
}

export interface TaskPlan {
  title: string;
  objective: string;
  category: string;
  steps: PlanStep[];
  missing_information: string[];
  safety_notes: string[];
}

export async function generateTaskPlan(
  prompt: string
): Promise<TaskPlan> {
  const response = await fetch(
    `${API_BASE_URL}/api/tasks/plan`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.detail || "Unable to generate task plan"
    );
  }

  const data = await response.json();

  if (!data.success || !data.plan) {
    throw new Error("Invalid AI response");
  }

  return data.plan as TaskPlan;
}


export async function checkBackendHealth() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/health`
    );

    if (!response.ok) {
      throw new Error("Backend request failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Backend connection error:", error);
    throw error;
  }
}
