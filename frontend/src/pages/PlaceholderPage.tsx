
import { Construction } from "lucide-react";

interface Props {
  title: string;
  description: string;
}

export default function PlaceholderPage({
  title,
  description,
}: Props) {
  return (
    <main className="p-8 text-white">
      <h1 className="text-3xl font-bold">{title}</h1>

      <p className="text-gray-400 mt-2">{description}</p>

      <div className="mt-10 min-h-[350px] rounded-2xl border border-white/10 bg-[#171820] flex flex-col items-center justify-center text-center">
        <Construction size={42} className="text-violet-400 mb-4" />

        <h2 className="text-xl font-semibold">
          Coming Soon
        </h2>

        <p className="text-gray-500 mt-2">
          We're building this module for AgentX.
        </p>
      </div>
    </main>
  );
}
