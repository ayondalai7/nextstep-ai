import { useEffect, useState } from "react";
import {
  analyzeResume,
  type ParsedResume,
  handleOffload,
} from "../../services/resume";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../services/api";

export default function ResumeAnalyzer() {
  const [expanded, setExpanded] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedResume | null>(null);
  const navigate = useNavigate();

  // fetch saved resume on mount; fall back to localStorage if offline
  useEffect(() => {
    apiFetch<ParsedResume | null>("/resume/get", { method: "GET" })
      .then((data) => {
        if (
          data &&
          (data.name || data.email || (data.skills_raw?.length ?? 0) > 0)
        ) {
          setParsed(data);
          localStorage.setItem("parsedResume", JSON.stringify(data));
          localStorage.setItem("hasResume", "true");
        } else {
          setParsed(null);
          localStorage.removeItem("parsedResume");
          localStorage.removeItem("hasResume");
        }
      })
      .catch(() => {
        const stored = localStorage.getItem("parsedResume");
        if (stored) setParsed(JSON.parse(stored));
      });
  }, []);

  async function handleParse() {
    if (!file) return setError("Choose a PDF first.");
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeResume(file); // returns ParsedResume JSON
      setParsed(res);
      if (res && ((res.skills_raw?.length ?? 0) > 0 || res.email || res.name)) {
        localStorage.setItem("hasResume", "true");
        localStorage.setItem("parsedResume", JSON.stringify(res));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to parse resume");
    } finally {
      setLoading(false);
    }
  }

  async function handleOffloadClick() {
    try {
      await handleOffload();
      setParsed(null);
      setFile(null);
      localStorage.removeItem("parsedResume");
      localStorage.removeItem("hasResume");
      navigate("/dashboard/resume-analyzer", { replace: true });
    } catch (e) {
      console.error("Offload failed:", e);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-1">Resume Analyzer</h2>
      <p className="text-sm text-gray-400 mb-4">
        Upload your PDF resume once. It will persist until you offload it.
      </p>

      {!parsed && (
        <>
          <div className="mb-4">
            <input
              id="resumeUpload"
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setFile(f);
                setError(null);
              }}
              className="block w-full text-sm text-gray-200
                         file:mr-4 file:py-2 file:px-4
                         file:rounded-full file:border-0
                         file:text-sm file:font-semibold
                         file:bg-indigo-600 file:text-white
                         hover:file:bg-indigo-700
                         cursor-pointer"
            />
            <div className="text-xs text-gray-400 mt-2">
              {file ? (
                <>
                  Selected: <b>{file.name}</b>
                </>
              ) : (
                "No file selected"
              )}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleParse}
            disabled={!file || loading}
            className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 shadow-md"
          >
            {loading ? "Analyzing…" : "Upload Resume & Continue"}
          </motion.button>
        </>
      )}

      {error && <p className="mt-3 text-red-500">{error}</p>}

      <AnimatePresence>
        {parsed && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mt-8 rounded-2xl shadow-2xl bg-white/90 backdrop-blur-xl border border-gray-200 p-6 space-y-4"
          >
            <h3 className="text-xl font-bold text-gray-900">
              📄 Current Resume
            </h3>
            {parsed?.name && (
              <div className="flex items-center text-gray-800">
                <span className="mr-2">👤</span>
                <span className="font-semibold">{parsed.name}</span>
              </div>
            )}
            {parsed?.email && (
              <div className="flex items-center text-gray-700">
                <span className="mr-2">📧</span>
                {parsed.email}
              </div>
            )}
            {parsed?.phone && (
              <div className="flex items-center text-gray-700">
                <span className="mr-2">📱</span>
                {parsed.phone}
              </div>
            )}
            {(parsed?.skills_raw ?? []).length > 0 && (
              <div className="flex items-start text-gray-800 text-sm">
                <span className="mr-2">🛠️</span>
                <span className="text-indigo-600 font-medium">
                  {(parsed.skills_raw ?? []).slice(0, 8).join(", ")}
                </span>
                {(parsed.skills_raw?.length ?? 0) > 8 && (
                  <span className="ml-1">…</span>
                )}
              </div>
            )}
            {parsed.raw_excerpt && (
              <div className="text-sm text-gray-700 leading-relaxed bg-gray-50/80 p-4 rounded-xl border border-gray-200">
                <span className="font-semibold block mb-2">📝 Excerpt:</span>
                {expanded
                  ? parsed.raw_excerpt
                  : `${parsed.raw_excerpt.slice(0, 250)}…`}
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="ml-2 text-indigo-600 font-medium hover:underline"
                >
                  {expanded ? "Read less" : "Read more"}
                </button>
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/dashboard/skills")}
                className="px-6 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-md"
              >
                Go to Skills →
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOffloadClick}
                className="px-6 py-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700 shadow-md"
              >
                Offload Resume
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
