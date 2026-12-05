
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import PlaceholderPage from "./pages/PlaceholderPage";
import TaskManager from "./pages/TaskManager";
import BrowserMonitor from "./pages/BrowserMonitor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/agents" element={
            <PlaceholderPage title="AI Agents" description="Manage and monitor your autonomous agents." />
          } />

          <Route path="/tasks" element={<TaskManager />} />
            
          <Route path="/browser" element={<BrowserMonitor />} />
          

          <Route path="/approvals" element={
            <PlaceholderPage title="Approval Center" description="Review and approve pending agent actions." />
          } />

          <Route path="/activity" element={
            <PlaceholderPage title="Activity Logs" description="Monitor real-time agent activity." />
          } />

          <Route path="/memory" element={
            <PlaceholderPage title="Agent Memory" description="Manage stored preferences and information." />
          } />

          <Route path="/history" element={
            <PlaceholderPage title="Execution History" description="Review previous agent executions." />
          } />

          <Route path="/settings" element={
            <PlaceholderPage title="Settings" description="Configure your AgentX environment." />
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
