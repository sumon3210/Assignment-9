import { useEffect, useState, FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { usePath, navigate } from "../lib/router";
import { apiFetch } from "../lib/api";
import { LoadingSpinner } from "../components/Loader";
import { Room } from "../types";
import toast from "react-hot-toast";
import { 
  Building, 
  MapPin, 
  Users, 
  DollarSign, 
  Clock, 
  Star, 
  Edit3, 
  Trash2, 
  Calendar, 
  CheckCircle, 
  ChevronLeft, 
  StickyNote, 
  Settings, 
  Wrench,
  Sparkles,
  Layers
} from "lucide-react";

export default function RoomDetails() {
  const currentPath = usePath();
  const { user } = useAuth();
  
  // Parse room ID from path: "/rooms/some-id"
  const roomId = currentPath.split("/").pop() || "";
  
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Booking Form State
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [specialNote, setSpecialNote] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [totalCost, setTotalCost] = useState(0);

  // Edit Mode State (Room Owner ONLY)
  const [editMode, setEditMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editFloor, setEditFloor] = useState(1);
  const [editCapacity, setEditCapacity] = useState(4);
  const [editHourlyRate, setEditHourlyRate] = useState(10);
  const [editAmenities, setEditAmenities] = useState<string[]>([]);
  const [updating, setUpdating] = useState(false);

  const availableAmenities = [
    "Wi-Fi",
    "Whiteboard",
    "Projector",
    "Power Outlets",
    "Quiet Zone",
    "Air Conditioning",
    "Comfortable Seating"
  ];

  // Load single room model
  const fetchRoomDetails = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(`/api/rooms/${roomId}`);
      if (res.ok) {
        const data = await res.json();
        setRoom(data);
        
        // Setup editing defaults
        setEditName(data.name);
        setEditDesc(data.description);
        setEditImage(data.imageURL);
        setEditFloor(data.floor);
        setEditCapacity(data.capacity);
        setEditHourlyRate(data.hourlyRate);
        setEditAmenities(data.amenities || []);
      } else {
        toast.error("Unable to load study room details.");
        navigate("/rooms");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error fetching study room details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "StudyNook – Room Details";
    // Set default tomorrow date for booking
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDate(tomorrow.toISOString().split("T")[0]);
    
    if (roomId) {
      fetchRoomDetails();
    }
  }, [roomId]);

  // Handle live billing changes
  useEffect(() => {
    if (!room) return;
    
    const timeToMinutes = (timeStr: string): number => {
      const [h, m] = timeStr.split(":").map(Number);
      return h * 60 + m;
    };

    const startMins = timeToMinutes(startTime);
    const endMins = timeToMinutes(endTime);

    if (startMins < endMins) {
      const hoursCount = (endMins - startMins) / 60;
      setTotalCost(parseFloat((hoursCount * room.hourlyRate).toFixed(2)));
    } else {
      setTotalCost(0);
    }
  }, [startTime, endTime, room]);

  const isOwner = user && room && room.ownerId === user.id;

  // Handle Book Now Operation
  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to book a study room!");
      navigate("/login");
      return;
    }

    if (!date || !startTime || !endTime) {
      toast.error("Please fill in the date and time parameters.");
      return;
    }

    // Double check constraints
    const timeToMinutes = (timeStr: string): number => {
      const [h, m] = timeStr.split(":").map(Number);
      return h * 60 + m;
    };

    const startMins = timeToMinutes(startTime);
    const endMins = timeToMinutes(endTime);

    if (startMins >= endMins) {
      toast.error("Start reservation must precede the End reservation hour!");
      return;
    }

    try {
      setBookingLoading(true);
      const res = await apiFetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room?.id,
          date,
          startTime,
          endTime,
          specialNote
        })
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Room booked successfully!");
        navigate("/my-bookings");
      } else {
        toast.error(data.message || "Failed to finalize room booking.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during booking transmission.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Handle Room Update (Owner only)
  const handleUpdateRoom = async (e: FormEvent) => {
    e.preventDefault();
    if (!editName || !editDesc || !editImage || !editHourlyRate) {
      toast.error("Please fill in all room fields.");
      return;
    }

    try {
      setUpdating(true);
      const res = await apiFetch(`/api/rooms/${roomId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          description: editDesc,
          imageURL: editImage,
          floor: editFloor,
          capacity: editCapacity,
          hourlyRate: editHourlyRate,
          amenities: editAmenities
        })
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Room updated successfully!");
        setEditMode(false);
        fetchRoomDetails();
      } else {
        toast.error(data.message || "Unable to update library study room.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network failure updating listing.");
    } finally {
      setUpdating(false);
    }
  };

  // Handle Room Deletion (Owner only)
  const handleDeleteRoom = async () => {
    try {
      setDeleting(true);
      const res = await apiFetch(`/api/rooms/${roomId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        toast.success("Room deleted successfully");
        setShowDeleteConfirm(false);
        navigate("/rooms");
      } else {
        const data = await res.json();
        toast.error(data.message || "Deletion failed on server.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network failure during deletion request.");
    } finally {
      setDeleting(false);
    }
  };

  const handleEditAmenityToggle = (amenity: string) => {
    if (editAmenities.includes(amenity)) {
      setEditAmenities(prev => prev.filter(a => a !== amenity));
    } else {
      setEditAmenities(prev => [...prev, amenity]);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
        <div className="text-center space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-gray-500 font-medium text-sm">Collating study room archives...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Not Found</h2>
        <p className="text-gray-500">The study room you requested might have been deleted by the owner.</p>
        <button onClick={() => navigate("/rooms")} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition">
          Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-200" id="room-details-view">
      
      {/* Return Navigation */}
      <button
        onClick={() => navigate("/rooms")}
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-emerald-600 transition"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Return to Catalog Workspace</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* Left Side: Room details sheet */}
        <div className="lg:col-span-2 space-y-8 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-zinc-800 shadow-xs">
          
          {/* Main Visual Image Banner */}
          <div className="relative h-64 sm:h-[400px] rounded-2xl overflow-hidden bg-gray-100 border border-gray-100 dark:border-zinc-850">
            <img
              src={room.imageURL}
              alt={room.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            
            {/* Dynamic Status Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-emerald-600 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md">
                <Layers className="w-3.5 h-3.5" />
                <span>Floor {room.floor}</span>
              </span>
              <span className="bg-gray-900/90 dark:bg-zinc-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md">
                <Users className="w-3.5 h-3.5 text-emerald-450" />
                <span>Seats {room.capacity}</span>
              </span>
            </div>

            <div className="absolute bottom-4 right-4 bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{room.bookingCount || 0} Successful Reservings</span>
            </div>
          </div>

          {/* Heading Name and Pricing */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-gray-100 dark:border-zinc-850">
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-mono">WORKSPACE ROOM #{room.id.substring(5, 9).toUpperCase()}</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{room.name}</h1>
            </div>
            
            <div className="flex items-baseline gap-1.5 bg-emerald-500/10 px-4 py-2 rounded-2xl border border-emerald-550/15">
              <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400 self-center" />
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{room.hourlyRate}</span>
              <span className="text-xs font-semibold text-gray-500 dark:text-zinc-400 uppercase font-mono">/ hour</span>
            </div>
          </div>

          {/* Room Description text */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider font-mono">Facility Summary</h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {room.description}
            </p>
          </div>

          {/* Amenities checklist */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider font-mono">Available Setup & Tools</h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities && room.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-gray-50 dark:bg-zinc-850 text-gray-700 dark:text-zinc-200 border border-gray-100 dark:border-zinc-800 cursor-default"
                >
                  ⚡ {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Owner details banner */}
          <div className="bg-gray-50 dark:bg-zinc-950 p-5 rounded-2xl flex items-center justify-between border border-gray-100 dark:border-zinc-850 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-xl">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Primary Room Owner</p>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">{room.ownerName}</h4>
                <p className="text-xs text-gray-500 truncate max-w-[200px] sm:max-w-none">{room.ownerEmail}</p>
              </div>
            </div>

            {/* Owner Label badge */}
            {isOwner && (
              <span className="bg-orange-50 dark:bg-orange-950/30 text-orange-650 dark:text-orange-400 px-3 py-1.5 rounded-full text-xs font-bold font-mono uppercase tracking-wider border border-orange-200/20">
                ⭐ Owner Account
              </span>
            )}
          </div>

        </div>

        {/* Right Side Column: Booking reservation or Owner actions */}
        <div className="space-y-8">
          
          {/* OWNER MANAGEMENT CABINET (Visible only to owners) */}
          {isOwner && (
            <div className="bg-orange-50/50 dark:bg-orange-950/10 rounded-3xl p-6 border border-orange-100 dark:border-orange-900/30 space-y-5">
              <div className="flex items-center gap-2 text-orange-850 dark:text-orange-450">
                <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: "12s" }} />
                <h3 className="font-extrabold tracking-tight">Listing Executive Suite</h3>
              </div>
              <p className="text-xs text-orange-700 dark:text-orange-300 leading-relaxed">
                As the executive owner of this library workspace listing, you can update general information, hourly rate, details, or terminate the catalog entry.
              </p>
              
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="w-full py-3 cursor-pointer bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-xs"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{editMode ? "Minimize Edit Console" : "Edit Room Specifications"}</span>
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-3 cursor-pointer bg-red-50 hover:bg-red-100 text-red-650 hover:text-red-700 font-bold rounded-2xl text-sm transition flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Listing Workspace</span>
                </button>
              </div>
            </div>
          )}

          {/* EDIT FORM (Visible when editMode is toggled) */}
          {isOwner && editMode && (
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-200 dark:border-zinc-800 space-y-5 shadow-lg animate-in slide-in-from-top-4 duration-300">
              <h3 className="text-base font-extrabold text-gray-950 dark:text-white flex items-center gap-1.5">
                <Wrench className="w-4.5 h-4.5 text-emerald-555" />
                <span>Edit Specifications</span>
              </h3>
              
              <form onSubmit={handleUpdateRoom} className="space-y-4 text-xs sm:text-sm">
                
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Room Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Banner Photo URL</label>
                  <input
                    type="text"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Floor Level</label>
                    <input
                      type="number"
                      value={editFloor}
                      onChange={(e) => setEditFloor(Number(e.target.value))}
                      className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Capacity (Seats)</label>
                    <input
                      type="number"
                      value={editCapacity}
                      onChange={(e) => setEditCapacity(Number(e.target.value))}
                      className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Hourly Rate (USD)</label>
                  <input
                    type="number"
                    value={editHourlyRate}
                    onChange={(e) => setEditHourlyRate(Number(e.target.value))}
                    className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Detailed Description</label>
                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full p-2.5 outline-none rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 focus:border-orange-500 text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400">Amenities Setup</label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {availableAmenities.map(amenity => {
                      const active = editAmenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => handleEditAmenityToggle(amenity)}
                          className={`p-2 rounded-lg cursor-pointer text-left text-xs font-semibold border transition ${
                            active
                              ? "bg-orange-500 text-white border-orange-500"
                              : "bg-gray-50 dark:bg-zinc-950 text-gray-600 dark:text-zinc-350 border-gray-200 dark:border-zinc-800"
                          }`}
                        >
                          {active ? "✓ " : "+ "} {amenity}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-55"
                >
                  {updating ? "Saving Changes..." : "Approve Specifications Changes"}
                </button>
              </form>
            </div>
          )}

          {/* ACTIVE RESERVATION SYSTEM (Hidden from Owner) */}
          {(!room || room.ownerId !== user?.id) && (
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-zinc-800 shadow-md space-y-6">
              
              <div className="space-y-1 border-b border-gray-100 dark:border-zinc-850 pb-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Interactive Billing</span>
                </div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">Reserve Study Slot</h3>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-5 text-xs sm:text-sm">
                
                {/* Date Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <span>Selected Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onClick={(e) => (e.target as any).showPicker?.()}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-3 font-semibold rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 border border-gray-200 dark:border-zinc-800 outline-none focus:border-emerald-555 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* Time range grid slots (08:00 to 20:00 limit instructions) */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-500" />
                      <span>Start Time</span>
                    </label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-3 rounded-xl font-semibold bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 border border-gray-200 dark:border-zinc-800 outline-none focus:border-emerald-555"
                    >
                      {Array.from({ length: 13 }).map((_, idx) => {
                        const h = 8 + idx;
                        const label = `${h < 10 ? '0' + h : h}:00`;
                        return <option key={label} value={label}>{label}</option>;
                      })}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-500" />
                      <span>End Time</span>
                    </label>
                    <select
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full p-3 rounded-xl font-semibold bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 border border-gray-200 dark:border-zinc-800 outline-none focus:border-emerald-555"
                    >
                      {Array.from({ length: 13 }).map((_, idx) => {
                        const h = 8 + idx;
                        const label = `${h < 10 ? '0' + h : h}:00`;
                        return <option key={label} value={label} disabled={h <= Number(startTime.split(":")[0])}>{label}</option>;
                      })}
                    </select>
                  </div>
                </div>

                <div className="text-[10px] text-gray-400 dark:text-zinc-500 leading-snug font-medium border-l-2 border-emerald-500 pl-2.5 py-0.5">
                  Study spaces are open from 08:00 to 20:00. Time overlap detection will cross-reference existing claims prior to confirmation.
                </div>

                {/* Special Note */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <StickyNote className="w-4 h-4 text-emerald-500" />
                    <span>Special Note (Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="We would appreciate marker pens... / Silent study focus cohort"
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full p-3 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 border border-gray-200 dark:border-zinc-800 outline-none focus:border-emerald-555 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* Live Billing visual cost box */}
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4.5 rounded-2xl border border-emerald-150/20 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-gray-500 dark:text-zinc-455">Computed Cost</p>
                    <p className="text-[10px] text-gray-400">Total active booking hours</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-emerald-600 dark:text-emerald-400" id="live-total-cost">
                      ${totalCost}
                    </p>
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">billed secure</p>
                  </div>
                </div>

                {/* CTA Action Booking Button */}
                <button
                  type="submit"
                  disabled={bookingLoading || !totalCost}
                  className="w-full cursor-pointer py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 dark:disabled:bg-zinc-800 disabled:text-gray-400 text-white font-bold rounded-2xl transition duration-150 flex items-center justify-center gap-2 shadow-md"
                >
                  {bookingLoading ? (
                    <span>Registering Reservation Slot...</span>
                  ) : (
                    <span>Book Study Room Now</span>
                  )}
                </button>

              </form>

            </div>
          )}

        </div>

      </div>

      {/* CUSTOM BUILT-IN OVERLAY MODAL FOR SAFE IN-IFRAME CONFIRMED DELETION */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200" id="custom-delete-details-modal">
          <div className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6 text-center transform scale-100 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-gray-950 dark:text-white">Delete This Study Room?</h3>
              <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
                Are you absolutely sure you want to delete <span className="font-bold text-gray-800 dark:text-zinc-200">"{room?.name || "this room"}"</span>? All future active reservations for this room will be cancelled. This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowDeleteConfirm(false)}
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
