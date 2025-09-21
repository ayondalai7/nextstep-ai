import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { useNavigate, useLocation } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        navigate("/login", { replace: true });
        setReady(true);
        return;
      }

      setUser(u);

      try {
        // 🔍 Check Firestore only once
        const ref = doc(db, "users", u.uid);
        const snap = await getDoc(ref);
        const resumeExists = snap.exists() && !!snap.data()?.resume;

        if (resumeExists) {
          localStorage.setItem("hasResume", "true");
          setReady(true);
          return; // ✅ let user roam freely
        }

        // ⛔ If no resume → only force redirect when they go to protected routes
        const protectedRoutes = [
          "/dashboard/skills",
          "/dashboard/career-paths",
          "/dashboard/mentor",
        ];
        if (
          protectedRoutes.includes(location.pathname) &&
          location.pathname !== "/dashboard/resume-analyzer"
        ) {
          navigate("/dashboard/resume-analyzer", { replace: true });
        }
      } catch (err) {
        console.error("Error checking resume:", err);
        // fallback → only redirect if not on analyzer
        if (location.pathname !== "/dashboard/resume-analyzer") {
          navigate("/dashboard/resume-analyzer", { replace: true });
        }
      }

      setReady(true);
    });

    return unsub;
  }, [navigate, location]);

  if (!ready) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-animated">
        <p className="text-white text-lg">Checking authentication…</p>
      </div>
    );
  }

  return <>{user && children}</>;
}
