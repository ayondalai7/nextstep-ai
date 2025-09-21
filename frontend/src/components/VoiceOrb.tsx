// src/components/VoiceOrb.tsx
import { motion } from "framer-motion";

export default function VoiceOrb() {
  return (
    <motion.div
      className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center shadow-lg"
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 2 }}
    >
      <span className="text-white font-bold">🎤</span>
    </motion.div>
  );
}
