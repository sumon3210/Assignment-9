import { useEffect } from "react";
import { navigate } from "../lib/router";
import { Telescope, Home, GraduationCap } from "lucide-react";

export default function NotFound() {
  useEffect(() => {
    document.title = "StudyNook – Page Not Found";
  }, []);

  return (
    <div className="max-w-md mx-auto my-20 px-6 text-center space-y-6 animate-in fade-in" id="notfound-workspace">
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600">
            <Telescope className="w-12 h-12" />
          </div>
          <div className="absolute -top-2 -right-2 bg-rose-600 text-white font-mono text-[10px] font-black px-2 py-0.5 rounded-full">
            404
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Clipped coordinate</h2>
        <p className="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
          The library corridor you followed does not list this directory index. The study room might have been archived or reassigned.
        </p>
      </div>

      <div className="pt-2 flex justify-center gap-3">
        <button
          onClick={() => navigate("/")}
          className="bg-emerald-600 hover:bg-emerald-700 cursor-pointer text-white px-5 py-3 rounded-2xl text-xs font-bold font-mono tracking-wide uppercase flex items-center gap-1.5 shadow-sm transition"
        >
          <Home className="w-4 h-4" />
          <span>Home Dashboard</span>
        </button>
        <button
          onClick={() => navigate("/rooms")}
          className="border border-gray-205 dark:border-zinc-800 text-gray-700 dark:text-zinc-350 hover:bg-gray-50 dark:hover:bg-zinc-900 px-5 py-3 rounded-2xl text-xs font-bold font-mono tracking-wide uppercase flex items-center gap-1.5 transition"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Catalog List</span>
        </button>
      </div>
    </div>
  );
}
