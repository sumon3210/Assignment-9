import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Booking } from "../types";
import { navigate } from "../lib/router";
import { apiFetch } from "../lib/api";
import { LoadingSpinner } from "../components/Loader";
import toast from "react-hot-toast";
import { CalendarRange, DollarSign, Clock, CheckCircle, XCircle, Trash2, Tag, Calendar } from "lucide-react";

export default function MyBookings() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyBookings = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error loading bookings database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "StudyNook – My Bookings";

    if (!authLoading && !user) {
      toast.error("Please login to inspect your booking logs.");
      navigate("/login");
      return;
    }

    if (user) {
      fetchMyBookings();
    }
  }, [user, authLoading]);

  // Cancel reservation slot handler
  const handleCancelBooking = async (bookingId: string) => {
    const confirmation = window.confirm("Are you sure you want to cancel this study room slot reservation? This setting is final.");
    if (!confirmation) return;

    try {
      const res = await apiFetch(`/api/bookings/${bookingId}/cancel`, {
        method: "PATCH"
      });

      if (res.ok) {
        toast.success("Booking cancelled");
        // Rerender items instantly inside view
        setBookings(prev => prev.map(b => {
          if (b.id === bookingId) {
            return { ...b, status: "cancelled" };
          }
          return b;
        }));
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to cancel booking.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during cancellation submission.");
    }
  };

  // Checks if booking is in the future
  const isFutureBooking = (bookingDate: string, startTime: string) => {
    try {
      const bookingDateTime = new Date(`${bookingDate}T${startTime}`);
      return bookingDateTime > new Date();
    } catch (e) {
      return true; // Fallback
    }
  };

  // Checks if booking is already expired/ended
  const isBookingExpired = (bookingDate: string, endTime: string) => {
    try {
      const bookingEndDateTime = new Date(`${bookingDate}T${endTime}`);
      return bookingEndDateTime < new Date();
    } catch (e) {
      return false; // Fallback
    }
  };

  const activeBookings = bookings.filter(b => !isBookingExpired(b.date, b.endTime));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-200" id="my-bookings-view">
      
      {/* View Heading header */}
      <div className="pb-6 border-b border-gray-100 dark:border-zinc-855">
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest font-mono">Student Desk</p>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          My Reserved Study Slots
        </h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
          Review details of your active and historical bookings, track computed expenses, or drop active reservation windows in time.
        </p>
      </div>

      {/* Grid records display */}
      <div>
        {loading ? (
          <div className="py-20 text-center space-y-2">
            <LoadingSpinner size="md" />
            <p className="text-sm text-gray-400 font-medium">Downloading reserved archives...</p>
          </div>
        ) : activeBookings.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-zinc-900/10 border border-dashed border-gray-200 dark:border-zinc-800 rounded-3xl" id="my-bookings-empty">
            <CalendarRange className="w-12 h-12 text-gray-400 dark:text-zinc-650 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">You have no active bookings.</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1 leading-relaxed">
              Find and claim the perfect quiet spot to elevate your reading velocity or setup focused study sessions on campus.
            </p>
            <button
              onClick={() => navigate("/rooms")}
              className="mt-6 bg-emerald-600 cursor-pointer hover:bg-emerald-700 text-white font-extrabold px-6 py-3 rounded-2xl text-xs transition shadow-sm"
            >
              Explore Study Rooms
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="my-bookings-grid">
            {activeBookings.map((booking) => {
              const future = isFutureBooking(booking.date, booking.startTime);
              const isConfirmed = booking.status === "confirmed";

              return (
                <div
                  key={booking.id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-150 dark:border-zinc-800/80 overflow-hidden shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between"
                >
                  <div className="p-5 flex gap-4">
                    {/* Tiny thumbnail photo */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                      <img
                        src={booking.roomImage}
                        alt={booking.roomName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      {/* Booking code */}
                      <p className="text-[10px] font-mono uppercase font-bold text-gray-400">SLOT #{booking.id.substring(5, 10).toUpperCase()}</p>
                      
                      {/* Name */}
                      <h3
                        onClick={() => navigate(`/rooms/${booking.roomId}`)}
                        className="text-base font-bold text-gray-900 dark:text-white truncate cursor-pointer hover:text-emerald-555"
                      >
                        {booking.roomName}
                      </h3>

                      {/* Scheduling Metrics */}
                      <div className="space-y-1 text-xs text-gray-500 dark:text-zinc-400 font-medium">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-emerald-550 shrink-0" />
                          <span>{booking.date}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-550 shrink-0" />
                          <span>Slot: {booking.startTime} – {booking.endTime}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary row */}
                  <div className="bg-gray-50 dark:bg-zinc-950 px-5 py-3.5 flex items-center justify-between border-t border-gray-100 dark:border-zinc-850 gap-4">
                    <div className="flex items-center gap-3">
                      {/* Cost value */}
                      <div className="flex items-center font-bold text-emerald-600 dark:text-emerald-400">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-base">{booking.totalCost}</span>
                      </div>

                      {/* Status design template badge */}
                      {isConfirmed ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-750 dark:text-emerald-400 text-[10px] font-extrabold font-mono px-2.5 py-1 rounded-full border border-emerald-200/10 uppercase tracking-wider">
                          <CheckCircle className="w-3 h-3" />
                          <span>Confirmed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 text-rose-650 dark:text-rose-400 text-[10px] font-extrabold font-mono px-2.5 py-1 rounded-full border border-rose-200/10 uppercase tracking-wider">
                          <XCircle className="w-3 h-3" />
                          <span>Cancelled</span>
                        </span>
                      )}
                    </div>

                    {/* Action Controls */}
                    {isConfirmed && future && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="cursor-pointer text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100/80 px-3.5 py-2 rounded-xl transition flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
