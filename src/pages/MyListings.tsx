import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Room } from "../types";
import { navigate } from "../lib/router";
import { apiFetch } from "../lib/api";
import RoomCard from "../components/RoomCard";
import { RoomSkeletonGrid } from "../components/Loader";
import { Plus, EyeOff, LayoutGrid, CalendarRange } from "lucide-react";
import toast from "react-hot-toast";

export default function MyListings() {
  const { user, loading: authLoading } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // Deletion state coordinates
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState<string>("");
  const [deleting, setDeleting] = useState(false);

  const handleDeleteRoom = async () => {
    if (!deleteTargetId) return;
    try {
      setDeleting(true);
      const res = await apiFetch(`/api/rooms/${deleteTargetId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        toast.success(`Room "${deleteTargetName}" deleted successfully.`);
        fetchMyRooms();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to delete room listing.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error deleting room listing.");
    } finally {
      setDeleting(false);
      setDeleteTargetId(null);
      setDeleteTargetName("");
    }
  };

  const fetchMyRooms = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/rooms");
      if (res.ok) {
        const data = await res.json();
        // Client side filtering for robust modularity
        if (user) {
          const filtered = data.filter((room: Room) => room.ownerId === user.id);
          setRooms(filtered);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error loading listings catalog.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "StudyNook – My Hosted Rooms";

    // Unauthenticated protection
    if (!authLoading && !user) {
      toast.error("Please login to manage your study rooms listings.");
      navigate("/login");
      return;
    }

    if (user) {
      fetchMyRooms();
    }
  }, [user, authLoading]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-200" id="my-listings-view">
      
      {/* Page Title & Manage buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pb-6 border-b border-gray-100 dark:border-zinc-850">
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest">Ownership Dashboard</p>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            My Registered Listings
          </h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400">
            View, inspect details, update criteria specifications, or disable active study spaces in the general library directories.
          </p>
        </div>

        {user && (
          <button
            onClick={() => navigate("/add-room")}
            className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-2xl text-sm transition shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>List Another Room</span>
          </button>
        )}
      </div>

      {/* Grid container of personal properties */}
      <div>
        {loading ? (
          <RoomSkeletonGrid />
        ) : rooms.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-zinc-900/10 border border-dashed border-gray-200 dark:border-zinc-800 rounded-3xl" id="my-listings-empty">
            <EyeOff className="w-12 h-12 text-gray-400 dark:text-zinc-650 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">You haven't listed any rooms yet</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1 leading-relaxed">
              Unlock student and research team support by registering unused study coordinates in our catalogs today!
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <button
                onClick={() => navigate("/add-room")}
                className="bg-emerald-600 cursor-pointer hover:bg-emerald-700 text-white font-extrabold px-6 py-3 rounded-2xl text-xs transition shadow-sm"
              >
                Create Study Room Profile
              </button>
              <button
                onClick={() => navigate("/rooms")}
                className="border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900 font-bold px-6 py-3 rounded-2xl text-xs transition"
              >
                Inspect Public Catalog
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="my-listings-grid">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onDelete={() => {
                  setDeleteTargetId(room.id);
                  setDeleteTargetName(room.name);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* CUSTOM BUILT-IN OVERLAY MODAL FOR SAFE IN-IFRAME CONFIRMED DELETION */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200" id="custom-delete-modal">
          <div className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6 text-center transform scale-100 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 flex items-center justify-center mx-auto">
              <Plus className="w-6 h-6 rotate-45" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-gray-950 dark:text-white">Delete This Study Room?</h3>
              <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
                Are you absolutely sure you want to delete <span className="font-bold text-gray-800 dark:text-zinc-200">"{deleteTargetName}"</span>? All future active reservations for this room will be cancelled. This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  setDeleteTargetId(null);
                  setDeleteTargetName("");
                }}
                disabled={deleting}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-gray-700 dark:text-zinc-300 font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteRoom}
                disabled={deleting}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {deleting ? "Deleting..." : "Yes, Delete Listing"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
