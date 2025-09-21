import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { auth, db } from "../services/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function Home() {
  const [hasResume, setHasResume] = useState<boolean | null>(null);

  useEffect(() => {
    // 1️⃣ Check localStorage first
    const cached = localStorage.getItem("hasResume");
    if (cached === "true") {
      setHasResume(true);
      return;
    }

    // 2️⃣ If no cache, hit Firestore
    async function checkResume() {
      const user = auth.currentUser;
      if (!user) {
        setHasResume(false);
        return;
      }
      try {
        const ref = doc(db, "users", user.uid, "resume", "data");
        const snap = await getDoc(ref);
        const exists = snap.exists();
        setHasResume(exists);

        // 3️⃣ Persist result in localStorage
        if (exists) localStorage.setItem("hasResume", "true");
      } catch (err) {
        console.error("Resume check failed:", err);
        setHasResume(false);
      }
    }
    checkResume();
  }, []);

  return (
    <div className="bg-gradient-animated min-h-screen text-white flex items-center">
      <div className="w-full max-w-4xl mx-auto px-6 text-center">
        {/* … heading + tagline … */}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          {hasResume === null ? (
            <div className="animate-pulse w-32 h-10 rounded-lg bg-white/20" />
          ) : hasResume ? (
            <Link to="/dashboard/skills" className="btn btn-primary">
              Open Dashboard
            </Link>
          ) : (
            <Link to="/dashboard/resume-analyzer" className="btn btn-primary">
              Get Started
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  );
}
