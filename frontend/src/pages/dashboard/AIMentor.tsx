import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "../../services/api";

export default function AIMentor() {
  const [mentor, setMentor] = useState<"gemini" | "vertex">("gemini");
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; text: string; id: number }[]
  >([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;

    const uid = Date.now() + Math.floor(Math.random() * 1e6);
    const userMsg = { role: "user" as const, text: input.trim(), id: uid };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = [...messages, userMsg].map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

      // apiFetch returns parsed JSON already
      const data = await apiFetch<{ reply?: string }>(`/mentor/${mentor}`, {
        method: "POST",
        body: JSON.stringify({ messages: apiMessages }),
      });

      setMessages((m) => [
        ...m,
        {
          role: "ai",
          text: data?.reply || "⚠️ No response.",
          id: Date.now() + Math.floor(Math.random() * 1e6),
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "ai",
          text: "⚠️ Sorry, I couldn’t reply. Try switching mentor mode or retry.",
          id: Date.now() + Math.floor(Math.random() * 1e6),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

 return (
    <div className="flex justify-center items-center min-h-[85vh] px-3 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-3xl p-[2px] rounded-3xl shadow-xl
                   bg-gradient-to-r from-purple-400/40 via-indigo-400/40 to-blue-400/40
                   backdrop-blur-xl"
      >
        {/* Glass Chat Box */}
        <div
          className="rounded-3xl bg-white/20 dark:bg-gray-800/30 backdrop-blur-2xl 
                        shadow-2xl flex flex-col h-[75vh] sm:h-[70vh] overflow-hidden border border-white/30"
        >
          {/* Header with dropdown pill */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/20">
            <div className="flex items-center space-x-3">
              <select
                value={mentor}
                onChange={(e) =>
                  setMentor(e.target.value as "gemini" | "vertex")
                }
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 
                           text-white text-sm font-medium shadow-md focus:outline-none cursor-pointer"
              >
                <option value="gemini">✨ Gemini Mentor</option>
                <option value="vertex">🔮 Vertex Mentor</option>
              </select>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                AI Mentor
              </h2>
            </div>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5 scrollbar-thin scrollbar-thumb-purple-400/60">
            <AnimatePresence>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.35 }}
                  className={`flex ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm shadow-lg max-w-[80%] sm:max-w-[70%] relative group
                      ${
                        m.role === "user"
                          ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                          : "bg-white/40 dark:bg-gray-900/50 text-gray-800 dark:text-gray-100 border border-white/20 backdrop-blur-md"
                      }`}
                  >
                    {m.text}
                    {m.role === "ai" && (
                      <div className="flex space-x-3 absolute -bottom-6 left-2 text-gray-400 text-xs opacity-0 group-hover:opacity-100 transition">
                        <button className="hover:text-green-500">👍</button>
                        <button className="hover:text-red-500">👎</button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="px-4 py-2 rounded-2xl bg-white/40 text-gray-600 shadow-md text-sm flex space-x-2 backdrop-blur-md">
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Bar */}
          <div className="px-4 sm:px-6 py-3 border-t border-white/20 flex items-center space-x-3 bg-white/10 backdrop-blur-md">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(event) => event.key === "Enter" && sendMessage()}
                placeholder="Ask me anything about your career..."
                className="w-full px-5 py-3 rounded-full border border-white/30
                           focus:ring-2 focus:ring-purple-500 focus:outline-none
                           transition-all text-sm shadow-inner bg-white/30 text-gray-900 dark:text-white"
              />
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              onClick={sendMessage}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600
                         text-white font-semibold shadow-lg hover:shadow-purple-500/40 transition-all"
            >
              Send
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
