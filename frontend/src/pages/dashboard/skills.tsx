// frontend/src/pages/dashboard/skills.tsx
import { useEffect, useState } from "react";
import { fetchSkillsCategorized, type SkillsResponse } from "../../services/skills";
import { motion } from "framer-motion";

export default function Skills() {
  const [loading, setLoading] = useState(true);
  const [categorized, setCategorized] = useState<SkillsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const cat = await fetchSkillsCategorized();
        setCategorized(cat);
      } catch (e: unknown) {
        if (e instanceof Error) setError(e.message);
        else setError("Failed to load skills");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="p-6">Loading skills…</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!categorized) return <p className="p-6">No skills found.</p>;

  const { categories } = categorized;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <h2 className="text-3xl font-bold flex items-center gap-2 text-gray-900">
        🛠️ Your Skills
      </h2>

      <SkillGroup
        title="🔥 Core Skills"
        skills={categories.core || []}
        color="from-green-400 to-emerald-600"
        icon="💎"
      />
      <SkillGroup
        title="🌐 Adjacent Skills"
        skills={categories.adjacent || []}
        color="from-blue-400 to-indigo-600"
        icon="📘"
      />
      <SkillGroup
        title="🚀 Gap Skills"
        skills={categories.gaps || []}
        color="from-red-400 to-pink-600"
        icon="⚡"
      />
    </div>
  );
}

function SkillGroup({
  title,
  skills,
  color,
  icon,
}: {
  title: string;
  skills: string[];
  color: string;
  icon: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-3"
    >
      <h3 className="text-xl font-semibold flex items-center gap-2 text-gray-900">
        {icon} {title}
      </h3>
      <div className="flex flex-wrap gap-2 ">
        {skills.length > 0 ? (
          skills.map((s) => (
            <motion.span
              key={s}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium text-white shadow-md bg-gradient-to-r ${color}`}
            >
              {s}
            </motion.span>
          ))
        ) : (
          <span className="text-emerald-600 font-medium">🎉 No major gaps detected!</span>

        )}
      </div>
    </motion.div>
  );
}
