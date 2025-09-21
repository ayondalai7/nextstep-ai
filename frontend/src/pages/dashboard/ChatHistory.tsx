import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { apiFetch } from "../../services/api";

type Turn = {
  source: "gemini" | "vertex";
  request: { role: "user" | "mentor"; content: string }[];
  response: string;
  createdAt: string;
};

export default function ChatHistory() {
  const [turns, setTurns] = useState<Turn[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<Turn[]>("/history/mentor?limit=30");
        setTurns(data);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Failed to fetch history");
      }
    })();
  }, []);

  if (err) return <p className="p-4 text-red-500">{err}</p>;
  if (!turns) return <p className="p-4">Loading history…</p>;



  return (
    <div className="p-4 space-y-4">
      {turns.map((t, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-gray-200 bg-white/80 p-3"
        >
          <div className="text-xs text-gray-500 flex justify-between">
            <span>Model: <b>{t.source === "gemini" ? "Gemini Mentor" : "Vertex AI Mentor"}</b></span>
            <span>{new Date(t.createdAt).toLocaleString()}</span>
          </div>
          <div className="mt-2 text-sm">
            <div className="font-medium text-gray-700">User</div>
            <div className="text-gray-800">
              {t.request?.length ? t.request[t.request.length - 1]?.content : "(no prompt)"}
            </div>
            <div className="font-medium text-gray-700 mt-2">Mentor</div>
            <div className="text-gray-900">{t.response}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
