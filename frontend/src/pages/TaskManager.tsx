
import { useState } from "react";

import {
  Bot,
  Send,
  Sparkles,
  Globe,
  FileText,
  Plane,
  ShoppingCart,
  CheckCircle2,
  Clock,
  Play,
  X,
  ListChecks,
  AlertCircle,
  ShieldCheck,
  Loader2,
  Trash2,
} from "lucide-react";

import {
  generateTaskPlan,
  type TaskPlan,
} from "../services/api";

// --------------------------------------
// TYPES
// --------------------------------------

type TaskStatus =
  | "Planned"
  | "Running"
  | "Completed"
  | "Cancelled";

type Task = {
  id: number;
  prompt: string;
  category: string;
  status: TaskStatus;
  plan: TaskPlan;
};

type Category = {
  name: string;
  icon: typeof Bot;
};

// --------------------------------------
// TASK CATEGORIES
// --------------------------------------

const categories: Category[] = [
  { name: "General", icon: Bot },
  { name: "Research", icon: Globe },
  { name: "Forms", icon: FileText },
  { name: "Travel", icon: Plane },
  { name: "Shopping", icon: ShoppingCart },
];

// --------------------------------------
// MAIN COMPONENT
// --------------------------------------

export default function TaskManager() {
  // Input state
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("General");

  // AI planning state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  const [selectedPlan, setSelectedPlan] =
    useState<TaskPlan | null>(null);

  const [plannedPrompt, setPlannedPrompt] = useState("");

  // Task queue
  const [tasks, setTasks] = useState<Task[]>([]);

  // --------------------------------------
  // GENERATE AI PLAN
  // --------------------------------------

  const handlePlan = async () => {
    if (!prompt.trim() || loading) return;

    const currentPrompt = prompt.trim();

    try {
      setLoading(true);
      setError("");
      setPreview(false);
      setSelectedPlan(null);

      const plan = await generateTaskPlan(
        `Preferred task category: ${category}.\nUser request: ${currentPrompt}`
      );

      // Basic response validation
      if (
        !plan.title ||
        !plan.objective ||
        !Array.isArray(plan.steps) ||
        plan.steps.length === 0
      ) {
        throw new Error(
          "The AI returned an incomplete execution plan."
        );
      }

      setSelectedPlan(plan);
      setPlannedPrompt(currentPrompt);
      setPreview(true);

    } catch (err) {
      console.error("AgentX planning error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate an AI plan. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------
  // ADD TASK TO QUEUE
  // --------------------------------------

  const handleCreateTask = () => {
    if (!selectedPlan) return;

    const newTask: Task = {
      id: Date.now(),
      prompt: plannedPrompt,
      category: selectedPlan.category || category,
      status: "Planned",
      plan: selectedPlan,
    };

    setTasks((previous) => [
      newTask,
      ...previous,
    ]);

    setPrompt("");
    setPlannedPrompt("");
    setSelectedPlan(null);
    setPreview(false);
    setError("");
  };

  // --------------------------------------
  // UPDATE TASK STATUS
  // --------------------------------------

  const updateStatus = (
    id: number,
    status: TaskStatus
  ) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, status }
          : task
      )
    );
  };

  // --------------------------------------
  // DELETE TASK
  // --------------------------------------

  const deleteTask = (id: number) => {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );
  };

  // --------------------------------------
  // STATUS COLORS
  // --------------------------------------

  const statusStyle = (status: TaskStatus) => {
    switch (status) {
      case "Running":
        return "text-blue-400 bg-blue-400/10";

      case "Completed":
        return "text-emerald-400 bg-emerald-400/10";

      case "Cancelled":
        return "text-red-400 bg-red-400/10";

      default:
        return "text-orange-400 bg-orange-400/10";
    }
  };

  // --------------------------------------
  // RENDER
  // --------------------------------------

  return (
    <main className="p-8 text-white min-h-screen">

      {/* PAGE HEADER */}

      <header className="mb-8">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold">
              Task Manager
            </h1>

            <p className="text-gray-400 mt-2">
              Tell AgentX what you want done.
              Your AI agent will create an execution plan.
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />

            <span className="text-emerald-400 text-xs">
              Local AI
            </span>
          </div>
        </div>
      </header>

      {/* ---------------------------------- */}
      {/* TASK COMPOSER */}
      {/* ---------------------------------- */}

      <section className="bg-[#171820] border border-white/10 rounded-2xl p-6 mb-8">

        <div className="flex items-center gap-2 mb-5">
          <Sparkles
            className="text-violet-400"
            size={22}
          />

          <h2 className="text-lg font-semibold">
            Create a New Task
          </h2>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setError("");
          }}
          placeholder="Example: Find five hotels in Bangalore under ₹4,000 per night and compare their ratings..."
          rows={4}
          disabled={loading}
          className="w-full bg-[#0c0d12] border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-600 outline-none focus:border-violet-500 resize-none disabled:opacity-50"
        />

        {/* CATEGORY SELECTION */}

        <div className="mt-5">

          <p className="text-sm text-gray-400 mb-3">
            Select task category
          </p>

          <div className="flex flex-wrap gap-3">

            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => setCategory(item.name)}
                  disabled={loading}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition ${
                    category === item.name
                      ? "bg-violet-600/20 border-violet-500 text-violet-400"
                      : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {item.name}
                </button>
              );
            })}

          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mt-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">

            <AlertCircle
              size={19}
              className="text-red-400 shrink-0 mt-0.5"
            />

            <div>
              <p className="text-red-400 text-sm font-medium">
                AI Planning Failed
              </p>

              <p className="text-red-300/80 text-sm mt-1">
                {error}
              </p>
            </div>

          </div>
        )}

        {/* GENERATE BUTTON */}

        <div className="flex justify-end mt-6">

          <button
            onClick={handlePlan}
            disabled={!prompt.trim() || loading}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition"
          >

            {loading ? (
              <>
                <Loader2
                  size={17}
                  className="animate-spin"
                />

                AI is thinking...
              </>
            ) : (
              <>
                <Sparkles size={17} />

                Generate Execution Plan
              </>
            )}

          </button>

        </div>

      </section>

      {/* ---------------------------------- */}
      {/* AI EXECUTION PLAN */}
      {/* ---------------------------------- */}

      {preview && selectedPlan && (

        <section className="bg-[#171820] border border-violet-500/30 rounded-2xl p-6 mb-8">

          {/* PLAN HEADER */}

          <div className="flex items-center justify-between mb-6">

            <div className="flex items-center gap-2">
              <ListChecks
                className="text-violet-400"
                size={23}
              />

              <h2 className="font-semibold text-lg">
                AI Generated Execution Plan
              </h2>
            </div>

            <span className="text-xs px-3 py-1 rounded-full bg-violet-500/10 text-violet-400">
              Qwen · Local AI
            </span>

          </div>

          {/* PLAN TITLE */}

          <h3 className="text-xl font-semibold">
            {selectedPlan.title}
          </h3>

          <p className="text-gray-400 text-sm mt-2">
            {selectedPlan.objective}
          </p>

          <div className="mt-4">
            <span className="text-xs px-3 py-1 rounded-full bg-white/5 text-gray-400">
              {selectedPlan.category}
            </span>
          </div>

          {/* EXECUTION STEPS */}

          <div className="mt-8">

            <h3 className="text-sm font-semibold text-gray-300 mb-5">
              Execution Steps
            </h3>

            <div className="space-y-5">

              {selectedPlan.steps.map((step, index) => (

                <div
                  key={index}
                  className="flex items-start gap-4"
                >

                  <div className="w-9 h-9 shrink-0 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </div>

                  <div className="flex-1">

                    <p className="text-white font-medium text-sm">
                      {step.title}
                    </p>

                    <p className="text-gray-400 text-sm mt-1 leading-relaxed">
                      {step.description}
                    </p>

                    {step.requires_approval && (

                      <div className="flex items-center gap-2 mt-2 text-orange-400 text-xs">
                        <ShieldCheck size={14} />
                        User approval required
                      </div>

                    )}

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* MISSING INFORMATION */}

          {selectedPlan.missing_information.length > 0 && (

            <div className="mt-7 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">

              <div className="flex items-center gap-2 mb-3">
                <AlertCircle
                  size={18}
                  className="text-orange-400"
                />

                <p className="text-orange-400 font-medium text-sm">
                  Additional Information Needed
                </p>
              </div>

              <ul className="space-y-2">

                {selectedPlan.missing_information.map(
                  (item, index) => (

                    <li
                      key={index}
                      className="text-gray-300 text-sm"
                    >
                      • {item}
                    </li>

                  )
                )}

              </ul>

            </div>

          )}

          {/* SAFETY NOTES */}

          {selectedPlan.safety_notes.length > 0 && (

            <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">

              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck
                  size={18}
                  className="text-emerald-400"
                />

                <p className="text-gray-300 font-medium text-sm">
                  Safety Notes
                </p>
              </div>

              <ul className="space-y-2">

                {selectedPlan.safety_notes.map(
                  (item, index) => (

                    <li
                      key={index}
                      className="text-gray-400 text-sm"
                    >
                      • {item}
                    </li>

                  )
                )}

              </ul>

            </div>

          )}

          {/* PLAN ACTIONS */}

          <div className="flex justify-end gap-3 mt-8">

            <button
              onClick={() => {
                setPreview(false);
                setSelectedPlan(null);
                setError("");
              }}
              className="px-4 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white transition"
            >
              Discard
            </button>

            <button
              onClick={handleCreateTask}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 transition"
            >
              <Send size={16} />
              Add to Task Queue
            </button>

          </div>

        </section>

      )}

      {/* ---------------------------------- */}
      {/* TASK QUEUE */}
      {/* ---------------------------------- */}

      <section>

        <div className="flex justify-between items-center mb-5">

          <div>
            <h2 className="text-xl font-semibold">
              Task Queue
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              Manage your AI-generated task plans.
            </p>
          </div>

          <span className="text-gray-500 text-sm">
            {tasks.length} tasks
          </span>

        </div>

        {/* EMPTY STATE */}

        {tasks.length === 0 ? (

          <div className="bg-[#171820] border border-white/10 rounded-2xl py-16 flex flex-col items-center text-center">

            <Clock
              size={35}
              className="text-gray-600 mb-4"
            />

            <p className="text-gray-300">
              No tasks created yet
            </p>

            <p className="text-gray-500 text-sm mt-2">
              Your AI-generated tasks will appear here.
            </p>

          </div>

        ) : (

          <div className="space-y-4">

            {tasks.map((task) => (

              <div
                key={task.id}
                className="bg-[#171820] border border-white/10 rounded-2xl p-5"
              >

                {/* TASK DETAILS */}

                <div className="flex justify-between items-start gap-4">

                  <div className="flex-1">

                    <h3 className="font-semibold text-white">
                      {task.plan.title}
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      {task.plan.objective}
                    </p>

                    <p className="text-gray-500 text-xs mt-3">
                      {task.category} · ID: {task.id}
                    </p>

                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs shrink-0 ${statusStyle(task.status)}`}
                  >
                    {task.status}
                  </span>

                </div>

                {/* TASK FOOTER */}

                <div className="flex justify-between items-center mt-5 pt-4 border-t border-white/5">

                  <span className="text-gray-500 text-xs">
                    {task.plan.steps.length} planned steps
                  </span>

                  <div className="flex flex-wrap gap-2">

                    {task.status === "Planned" && (

                      <button
                        onClick={() =>
                          updateStatus(task.id, "Running")
                        }
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-violet-600 text-sm hover:bg-violet-500 transition"
                      >
                        <Play size={15} />
                        Start Demo
                      </button>

                    )}

                    {task.status === "Running" && (

                      <button
                        onClick={() =>
                          updateStatus(task.id, "Completed")
                        }
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-sm hover:bg-emerald-500 transition"
                      >
                        <CheckCircle2 size={15} />
                        Complete Demo
                      </button>

                    )}

                    {(task.status === "Planned" ||
                      task.status === "Running") && (

                      <button
                        onClick={() =>
                          updateStatus(task.id, "Cancelled")
                        }
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 transition"
                      >
                        <X size={15} />
                        Cancel
                      </button>

                    )}

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 rounded-lg bg-white/5 text-gray-500 hover:text-red-400 transition"
                      title="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
