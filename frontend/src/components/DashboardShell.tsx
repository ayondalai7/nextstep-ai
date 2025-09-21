// DashboardShell.tsx
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

export default function DashboardShell() {
  const location = useLocation();

  return (
    <div
      className="
        min-h-screen
        bg-gradient-to-br from-[#f6f7f9] via-[#f0f1f5] to-[#e6e8ec]
        dark:from-neutral-950 dark:via-neutral-900 dark:to-black
        bg-[length:300%_300%] animate-gradientShift
      "
    >
      <div className="max-w-6xl mx-auto px-4 pt-6 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Dashboard
          </h1>
        </div>

        {/* Content transition */}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-6"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}
