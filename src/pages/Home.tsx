import { useEffect, useState } from "react";
import { Room } from "../types";
import { navigate } from "../lib/router";
import { apiFetch } from "../lib/api";
import RoomCard from "../components/RoomCard";
import { RoomSkeletonGrid } from "../components/Loader";
import { ArrowRight, Star, ShieldCheck, Sparkles, Clock, Globe2, BookOpenCheck } from "lucide-react";

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Dynamic Browser Title
    document.title = "StudyNook – Find Your perfect Study Room";

    const fetchLatestRooms = async () => {
      try {
        const res = await apiFetch("/api/rooms/latest");
        if (res.ok) {
          const data = await res.json();
          setRooms(data);
        }
      } catch (err) {
        console.error("Failed to load newsroom models:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestRooms();
  }, []);

  return (
    <div className="space-y-20 pb-20 animate-in fade-in duration-305" id="home-view-container">
      
      {/* 1. HERO HEADER BANNER */}
      <section className="relative overflow-hidden py-20 sm:py-32 border-b border-gray-150 dark:border-zinc-900 bg-white dark:bg-zinc-950">
        {/* Beautiful high-definition background image layer with rich gradients for perfect text readability and contrast */}
        <div className="absolute inset-0 z-0">
          <img
            referrerPolicy="no-referrer"
            src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1920"
            alt="Beautiful Cozy Library Space"
            className="w-full h-full object-cover opacity-20 dark:opacity-10 scale-103 select-none pointer-events-none transition-all duration-700 blur-[0.5px]"
          />
          <div className="absolute inset-0 bg-radial from-emerald-50/30 via-white/90 to-white dark:from-zinc-900/10 dark:via-zinc-950/95 dark:to-zinc-950" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white dark:from-zinc-950 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider font-mono mb-6 border border-emerald-150/30 dark:border-emerald-900/20 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Redefining Library Productivity</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-950 dark:text-white tracking-tight leading-none max-w-4xl drop-shadow-xs">
            Find Your Perfect <br />
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-550 bg-clip-text text-transparent">
              Study Room
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-gray-600 dark:text-zinc-400 max-w-2xl leading-relaxed font-medium">
            Browse and book quiet, private study rooms in your library. List your own room easily and maximize academic achievements.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button
              onClick={() => navigate("/rooms")}
              className="w-full sm:w-auto cursor-pointer py-3.5 px-8 bg-emerald-600 hover:bg-emerald-750 text-white font-bold rounded-2xl shadow-lg hover:shadow-emerald-600/10 dark:hover:shadow-transparent transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              <span>Explore Study Rooms</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => navigate("/add-room")}
              className="w-full sm:w-auto cursor-pointer py-3.5 px-8 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-905 font-bold rounded-2xl transition"
            >
              List a Study Room
            </button>
          </div>

          {/* Social Stats Proofs */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-6 text-xs text-gray-500 dark:text-zinc-500 border-t border-gray-150/50 dark:border-zinc-900 pt-8 w-full max-w-xl">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <strong className="text-gray-800 dark:text-zinc-300">4.9 / 5</strong> User Rating
            </span>
            <span className="hidden sm:inline w-1 h-1 rounded-full bg-gray-300 dark:bg-zinc-800" />
            <span> Over <strong className="text-gray-800 dark:text-zinc-300">12,000+</strong> Hours Reserved </span>
            <span className="hidden sm:inline w-1 h-1 rounded-full bg-gray-300 dark:bg-zinc-800" />
            <span className="flex items-center gap-1 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Anti-Double Booking Guaranteed
            </span>
          </div>

        </div>
      </section>

      {/* 2. DYNAMIC SECTION: LATEST study rooms */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <div>
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest">Available Options</p>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-1">Available Study Rooms</h2>
          </div>
          <button
            onClick={() => navigate("/rooms")}
            className="cursor-pointer text-sm font-bold text-emerald-650 dark:text-emerald-450 hover:underline flex items-center gap-1 group"
          >
            <span>See All Rooms</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {loading ? (
          <RoomSkeletonGrid />
        ) : rooms.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500">No rooms listed yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="latest-rooms-grid">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </section>

      {/* 3. EXTRA STATIC SECTION: WHY CHOOSE STUDYNOOK (POLISHED INTERACTIVE BOX) */}
      <section className="bg-gray-50 dark:bg-zinc-900/40 py-16 border-y border-gray-100 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest">Architectural Quality</p>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-1">
              Engineered For Modern Collaboration
            </h2>
            <p className="text-gray-500 dark:text-zinc-450 text-sm sm:text-base mt-2.5">
              StudyNook resolves standard campus room conflicts by wrapping a smart, peer-to-peer listing design in double-booking defense layers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xs border border-gray-100 dark:border-zinc-800 space-y-4">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Double-Booking Shield</h3>
              <p className="text-sm text-gray-500 leading-relaxed dark:text-zinc-400">
                Our millisecond overlap algorithm scans incoming reservations boundaries against historic files. Same-room overlaps are mathematical impossibilities on StudyNook.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xs border border-gray-100 dark:border-zinc-800 space-y-4">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-600">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Hourly Micro-Economy</h3>
              <p className="text-sm text-gray-500 leading-relaxed dark:text-zinc-400">
                Only pay for active hours. Add clean study bookings beginning at 08:00 to 20:00. Cancel any setup before the slot time starts easily.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xs border border-gray-100 dark:border-zinc-800 space-y-4">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-600">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Direct Occupant Hub</h3>
              <p className="text-sm text-gray-500 leading-relaxed dark:text-zinc-400">
                Allow library officers and student leaders to easily run spaces. List unused rooms, manage pricing metrics, and track incoming billing effortlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. EXTRA STATIC SECTION: TESTIMONIALS / CO-STUDENT QUOTES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 dark:from-zinc-900 dark:to-zinc-950 rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl">
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl transform translate-x-12 -translate-y-12" />
          
          <div className="relative z-10 max-w-3xl">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">Academic Achievement</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 leading-tight">What Library Occupants Say</h2>
            
            <div className="mt-8 space-y-6">
              <p className="text-lg sm:text-xl italic text-emerald-100">
                "Our biotechnology senior research cohort had continuous booking overlap problems at the central study hall. Setting up StudyNook solved everything! We booked the Ada Lovelace Coding Deck for 4 hours with auto-cost calculations. It was a complete breeze!"
              </p>
              
              <div className="flex items-center gap-3 pt-2">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"
                    alt="Samantha K."
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Samantha Chaudhuri</h4>
                  <p className="text-xs text-emerald-300">Biomedical Science Lead, Class of 2026</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
