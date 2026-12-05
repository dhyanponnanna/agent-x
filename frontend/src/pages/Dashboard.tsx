import { useEffect, useState } from "react";
import { checkBackendHealth } from "../services/api";

import {
  Bot,
  Activity,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Globe,
  ShieldCheck,
} from "lucide-react";

const stats = [
  {
    title: "Active Agents",
    value: "0",
    icon: Bot,
    color: "text-violet-400",
  },
  {
    title: "Running Tasks",
    value: "0",
    icon: Activity,
    color: "text-blue-400",
  },
  {
    title: "Completed Tasks",
    value: "0",
    icon: CheckCircle2,
    color: "text-emerald-400",
  },
  {
    title: "Pending Approvals",
    value: "0",
    icon: Clock,
    color: "text-orange-400",
  },
];


export default function Dashboard() {
  const [backendStatus, setBackendStatus] = useState<
  "checking" | "online" | "offline"
>("checking");

useEffect(() => {
  const checkStatus = async () => {
    try {
      await checkBackendHealth();
      setBackendStatus("online");
    } catch {
      setBackendStatus("offline");
    }
  };

  checkStatus();

  const interval = setInterval(checkStatus, 10000);

  return () => clearInterval(interval);
}, []);

  return (
    <main className="flex-1 p-8 text-white">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-bold">Overview</h2>
          <p className="text-gray-400 mt-2">
            Monitor and manage your AI agents.
          </p>
        </div>

        
      <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2">
        <span
          className={`w-2 h-2 rounded-full ${
            backendStatus === "online"
              ? "bg-emerald-400"
              : backendStatus === "offline"
              ? "bg-red-400"
              : "bg-yellow-400 animate-pulse"
          }`}
        />

        <span className="text-sm text-gray-300">
          {backendStatus === "online"
            ? "Backend Online"
            : backendStatus === "offline"
            ? "Backend Offline"
            : "Connecting..."}
        </span>
      </div>
      </header>

      <section className="grid grid-cols-4 gap-5 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#171820] border border-white/10 rounded-2xl p-5"
            >
              <div className="flex justify-between">
                <p className="text-gray-400 text-sm">
                  {stat.title}
                </p>
                <Icon className={stat.color} size={21} />
              </div>

              <h3 className="text-3xl font-bold mt-5">
                {stat.value}
              </h3>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-[#171820] border border-white/10 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg">
              Recent Activity
            </h3>
            <Activity size={19} className="text-gray-400" />
          </div>

          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Activity size={36} className="text-gray-600 mb-4" />
            <p className="text-gray-300">No activity yet</p>
            <p className="text-gray-500 text-sm mt-2">
              Your agent activities will appear here.
            </p>
          </div>
        </div>

        <div className="bg-[#171820] border border-white/10 rounded-2xl p-6">
          <h3 className="font-semibold text-lg mb-6">
            Quick Actions
          </h3>

          {[
            { label: "New Task", icon: ArrowUpRight },
            { label: "Browser Monitor", icon: Globe },
            { label: "Approval Center", icon: ShieldCheck },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.label}
                className="w-full flex items-center justify-between p-4 mb-3 rounded-xl bg-white/5 hover:bg-white/10 text-sm"
              >
                {action.label}
                <Icon size={18} />
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
