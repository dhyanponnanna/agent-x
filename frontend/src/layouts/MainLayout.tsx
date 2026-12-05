
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#0c0d12] flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
