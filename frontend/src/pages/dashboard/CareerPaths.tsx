// src/pages/dashboard/CareerPaths.tsx
import { useState, useEffect } from "react";
import { apiFetch } from "../../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { parseCareerPaths, type ParsedPath } from "../../services/careerpath";

interface Path {
  title: string;
  why: string;
  steps: string[];
}

// 🔑 Helper: generate .ics text
function generateICS(title: string, steps: string[], startDate: Date) {
  let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nCALSCALE:GREGORIAN\n";
  const minutesPerStep = 60;

  steps.forEach((step, i) => {
    const start = new Date(startDate);
    start.setDate(start.getDate() + i);
    start.setHours(9, 0, 0, 0);
    const end = new Date(start.getTime() + minutesPerStep * 60000);

    const formatDate = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    ics += `BEGIN:VEVENT\n`;
    ics += `SUMMARY:${title}: Step ${i + 1}\n`;
    ics += `DESCRIPTION:${step}\n`;
    ics += `DTSTART:${formatDate(start)}\n`;
    ics += `DTEND:${formatDate(end)}\n`;
    ics += `END:VEVENT\n`;
  });

  ics += "END:VCALENDAR";
  return ics;
}

// 🔑 Helper: trigger download
function downloadICS(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// 🔔 Inline Toast
function Toast({
  message,
  show,
  onClose,
}: {
  message: string;
  show: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => onClose(), 7000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-4 rounded-2xl shadow-2xl text-sm font-medium w-80 backdrop-blur-lg border border-white/20"
        >
          <div className="flex flex-col space-y-3">
            <span>{message}</span>

            <div className="flex justify-between space-x-2">
              <a
                href="https://calendar.google.com/calendar/u/0/r/settings/import"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-3 py-1 text-xs bg-white/20 hover:bg-white/30 rounded-md text-center transition"
              >
                📅 Open Google Import
              </a>

              <button
                onClick={onClose}
                className="px-3 py-1 text-xs bg-white/20 hover:bg-white/30 rounded-md transition"
              >
                OK
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CareerPaths() {
  const [loading, setLoading] = useState(false);
  const [paths, setPaths] = useState<ParsedPath[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);

  async function generatePaths() {
    setLoading(true);
    setError(null);
    try {
      // ✅ apiFetch already parses JSON
      const data = await apiFetch<{ answer?: string }>("/builder/paths", { method: "POST" });
      const parsed = parseCareerPaths(data?.answer || "");
      setPaths(parsed);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to generate career paths"
      );
    } finally {
      setLoading(false);
    }
  }

  async function addPlan(path: Path) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

    try {
      const ics = generateICS(
        `NextStep-AI: ${path.title}`,
        path.steps,
        tomorrow
      );
      downloadICS("nextstep-plan.ics", ics);
      setToastMsg(
        "✅ 30-day plan downloaded — open it to add to your calendar"
      );
      setShowToast(true);
    } catch (err: unknown) {
      setToastMsg(
        err instanceof Error
          ? `❌ Failed to create plan: ${err.message}`
          : "❌ Failed to create plan"
      );
      setShowToast(true);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-3xl font-extrabold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
        Career Paths
      </h2>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={generatePaths}
        disabled={loading}
        className="px-8 py-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 
                   text-white font-semibold shadow-lg hover:shadow-purple-500/40 
                   transition-all duration-300 disabled:opacity-50"
      >
        {loading ? "Thinking…" : "✨ Generate Career Paths"}
      </motion.button>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      <AnimatePresence>
        {paths.length > 0 && (
          <motion.div
            initial="hidden"
            animate="show"
            exit="hidden"
            variants={{
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { staggerChildren: 0.15 } },
            }}
            className="mt-8 grid gap-8 md:grid-cols-2"
          >
            {paths.map((p, idx) => (
              <motion.div
                key={idx}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 },
                }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
                }}
                className="bg-white/80 backdrop-blur-xl border border-gray-200 p-6 rounded-2xl shadow-md transition"
              >
                <h3 className="text-lg font-bold text-indigo-700">{p.title}</h3>
                <p className="text-sm italic text-gray-600 mb-4">— {p.why}</p>

                <ol className="space-y-3 text-gray-800">
                  {p.steps.map((s, i) => (
                    <li key={i} className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold text-xs shadow">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ol>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addPlan(p)}
                  className="mt-6 px-5 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow hover:shadow-lg transition"
                >
                  ✨ Add 30-Day Plan
                </motion.button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <Toast
        message={toastMsg}
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}

export default CareerPaths;
