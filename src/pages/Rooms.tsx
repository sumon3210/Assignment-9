import { useEffect, useState, FormEvent } from "react";
import { Room } from "../types";
import { apiFetch } from "../lib/api";
import RoomCard from "../components/RoomCard";
import { RoomSkeletonGrid } from "../components/Loader";
import { Search, SlidersHorizontal, EyeOff, RotateCcw } from "lucide-react";

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const availableAmenities = [
    "Wi-Fi",
    "Whiteboard",
    "Projector",
    "Power Outlets",
    "Quiet Zone",
    "Air Conditioning",
    "Comfortable Seating"
  ];

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (search.trim() !== "") {
        queryParams.append("search", search.trim());
      }
      if (selectedAmenities.length > 0) {
        queryParams.append("amenities", selectedAmenities.join(","));
      }

      const res = await apiFetch(`/api/rooms?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Failed to load rooms array:", err);
    } finally {
      setLoading(false);
    }
  };

  // Run initial or filter-changed fetches
  useEffect(() => {
    document.title = "StudyNook – Browse Quiet Study Rooms";
    fetchRooms();
  }, [selectedAmenities]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    fetchRooms();
  };

  const handleAmenityToggle = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(prev => prev.filter(item => item !== amenity));
    } else {
      setSelectedAmenities(prev => [...prev, amenity]);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedAmenities([]);
    // Direct trigger since state set is async
    const fetchFresh = async () => {
      try {
        setLoading(true);
        const res = await apiFetch("/api/rooms");
        if (res.ok) {
          const data = await res.json();
          setRooms(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-300" id="rooms-view">
      
      {/* Page Title Header */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest">Workspace Explore</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Browse Library Study Rooms
        </h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Search for silence or collaborative group hubs. Select the specific tools you need for research success, select booking hours, and claim your nook.
        </p>
      </div>

      {/* Control Block: Search & Filter Chips */}
      <div className="bg-gray-50 dark:bg-zinc-900/50 p-6 rounded-2xl border border-gray-100 dark:border-zinc-800 space-y-5 shadow-xs">
        
        {/* Search Input bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2" id="search-form">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-405 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search rooms by name (e.g. Edison, Newton, Lovelace)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 pl-11 pr-4 py-3 rounded-xl border border-gray-205 dark:border-zinc-800 outline-none focus:border-emerald-500 dark:focus:border-emerald-500/50 font-medium text-sm transition"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-600 cursor-pointer hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl text-sm shadow-sm transition"
          >
            Search
          </button>
        </form>

        {/* Amenities Selection Row */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter By Amenities</span>
          </div>

          <div className="flex flex-wrap gap-2" id="amenities-chips-row">
            {availableAmenities.map((amenity) => {
              const isSelected = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  onClick={() => handleAmenityToggle(amenity)}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-bold border transition duration-150 ${
                    isSelected
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                      : "bg-white dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-zinc-350 hover:bg-gray-50 dark:hover:bg-zinc-900"
                  }`}
                  type="button"
                >
                  {amenity}
                </button>
              );
            })}

            {/* Clear Filters helper button */}
            {(search || selectedAmenities.length > 0) && (
              <button
                onClick={handleResetFilters}
                className="cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-bold text-gray-500 hover:text-red-500 border border-dashed border-gray-300 dark:border-zinc-700 hover:border-red-305 dark:hover:border-red-900 flex items-center gap-1 transition"
                type="button"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Grid Results display */}
      <div>
        {loading ? (
          <RoomSkeletonGrid />
        ) : rooms.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-zinc-900/10 border border-dashed border-gray-200 dark:border-zinc-800 rounded-3xl" id="no-rooms-fallback">
            <EyeOff className="w-12 h-12 text-gray-400 dark:text-zinc-650 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Study Rooms Found</h3>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              We couldn't locate any study room matching your exact combination of search terms or filter attributes.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-100 font-bold px-4 py-2.5 rounded-xl text-xs transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear Search Criteria</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="rooms-list-grid">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
