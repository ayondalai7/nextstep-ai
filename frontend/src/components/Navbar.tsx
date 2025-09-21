import { NavLink, Link, useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

export default function Navbar() {
  const navigate = useNavigate();

  const items = [
    { to: "/dashboard/skills", label: "Skills" },
    { to: "/dashboard/career-paths", label: "Career Paths" },
    { to: "/dashboard/resume-analyzer", label: "Resume Analyzer" },
    { to: "/dashboard/ai-mentor", label: "AI Mentor" },
  ];

  async function handleLogout() {
    try {
      await auth.signOut();
      localStorage.clear();
      sessionStorage.clear();
      navigate("/login", { replace: true });
    } catch (e) {
      console.error("Logout failed:", e);
    }
  }

  return (
    <header className="sticky top-0 z-50">
      <nav
        className="mx-4 mt-4 rounded-full border border-white/20
                   bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-indigo-500/30
                   backdrop-blur-xl shadow-2xl"
      >
        <div className="px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="font-extrabold text-white text-lg tracking-wide drop-shadow-lg
                       hover:scale-105 transition-transform"
          >
            ✨ NextStep AI
          </Link>

          {/* Nav Items + Logout */}
          <ul className="flex items-center gap-3 text-sm">
            {items.map((i) => (
              <li key={i.to}>
                <NavLink
                  to={i.to}
                  className={({ isActive }) =>
                    `px-5 py-2 rounded-full font-medium transition-all duration-200
                     ${
                       isActive
                         ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg scale-105"
                         : "text-white/80 hover:text-white hover:scale-105 hover:shadow-md hover:bg-white/20"
                     }`
                  }
                >
                  {i.label}
                </NavLink>
              </li>
            ))}

            {/* Logout Button */}
            <li>
              <button
                onClick={handleLogout}
                className="px-5 py-2 rounded-full font-semibold transition-all duration-200
                           bg-gradient-to-r from-rose-500 to-red-600
                           text-white shadow-lg hover:scale-105 hover:shadow-xl"
              >
                🚪 Logout
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
