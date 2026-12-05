
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  ListTodo,
  ShieldCheck,
  Activity,
  Settings,
  History,
  Globe,
  Brain,
} from "lucide-react";

const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "AI Agents", path: "/agents", icon: Bot },
  { name: "Tasks", path: "/tasks", icon: ListTodo },
  { name: "Browser Monitor", path: "/browser", icon: Globe },
  { name: "Approvals", path: "/approvals", icon: ShieldCheck },
  { name: "Activity Logs", path: "/activity", icon: Activity },
  { name: "Memory", path: "/memory", icon: Brain },
  { name: "History", path: "/history", icon: History },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 min-h-screen bg-[#101116] border-r border-white/10 p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
          <Bot className="text-white" size={23} />
        </div>

        <div>
          <h1 className="text-white text-xl font-bold">AgentX</h1>
          <p className="text-gray-500 text-xs">AI Control Center</p>
        </div>
      </div>

      <p className="text-gray-500 text-xs uppercase mb-4">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  isActive
                    ? "bg-violet-600/20 text-violet-400"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 pt-5">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 ${
              isActive ? "text-violet-400" : "text-gray-400"
            } hover:text-white`
          }
        >
          <Settings size={19} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}
