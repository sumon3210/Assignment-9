import { motion } from "motion/react";

export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div className="flex justify-center items-center py-6" id="loading-spinner-container">
      <div
        className={`${sizeClasses[size]} border-gray-200 border-t-emerald-600 rounded-full animate-spin`}
        id="loading-spinner-circle"
      />
    </div>
  );
}

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white/80 dark:bg-zinc-950/80 z-50 flex flex-col justify-center items-center gap-4 backdrop-blur-xs" id="loading-screen">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-emerald-100 dark:border-emerald-900/30 border-t-emerald-600 rounded-full animate-spin" />
        <div className="absolute text-xs font-bold text-emerald-600 tracking-widest font-mono animate-pulse">SN</div>
      </div>
      <p className="text-gray-500 dark:text-zinc-400 font-medium text-sm animate-pulse">Initializing StudyNook...</p>
    </div>
  );
}

export function RoomSkeletonGrid() {
  const items = Array.from({ length: 6 });
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="skeleton-grid">
      {items.map((_, i) => (
        <div
          key={i}
          className="border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden p-4 space-y-4 animate-pulse"
        >
          <div className="h-48 bg-gray-200 dark:bg-zinc-800 rounded-xl w-full" />
          <div className="space-y-2">
            <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-1/3" />
            <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded w-3/4" />
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-full" />
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-5/6" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded-full w-16" />
            <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded-full w-16" />
            <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded-full w-16" />
          </div>
          <div className="h-10 bg-gray-200 dark:bg-zinc-800 rounded-lg w-full pt-4" />
        </div>
      ))}
    </div>
  );
}
