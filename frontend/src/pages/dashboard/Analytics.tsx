import { useEffect, useState } from "react";
import { fetchSkillGaps } from "../../services/analytics";

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [gaps, setGaps] = useState<{ skill: string; count: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  async function load() {
    try {
      const data = await fetchSkillGaps();
      setGaps(data);
    } catch (e: unknown) {
      if (e instanceof Error) setError(e.message);
      else setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }
  load();
}, []);


  if (loading) return <p className="p-6">Loading analytics…</p>;
  if (error) return <p className="p-6 text-red-500">{error}</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">Top Skill Gaps (All Students)</h2>
      <ul className="list-disc list-inside space-y-2">
        {gaps.map((g) => (
          <li key={g.skill} className="flex justify-between">
            <span>{g.skill}</span>
            <span className="text-gray-500">{g.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
