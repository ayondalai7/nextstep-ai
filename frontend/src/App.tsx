import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import DashboardShell from "./components/DashboardShell";
import Skills from "./pages/dashboard/skills";
import CareerPaths from "./pages/dashboard/CareerPaths";
import ResumeAnalyzer from "./pages/dashboard/ResumeAnalyzer";
import AIMentor from "./pages/dashboard/AIMentor";
import Navbar from "./components/Navbar";
import AuthGuard from "./components/AuthGuard";
import Login from "./components/login";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* Navbar visible everywhere */}
        <Navbar />

        {/* Page routes */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <AuthGuard>
                  <DashboardShell />
                </AuthGuard>
              }
            >
              <Route path="skills" element={<Skills />} />
              <Route path="career-paths" element={<CareerPaths />} />
              <Route path="resume-analyzer" element={<ResumeAnalyzer />} />
              <Route path="ai-mentor" element={<AIMentor />} />
            </Route>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
