import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import toast from "react-hot-toast";
import { apiFetch } from "../lib/api";
import { Building, PlusCircle, LayoutGrid, Layers, DollarSign, Users, ChevronLeft, Image as ImageIcon } from "lucide-react";

export default function AddRoom() {
  const { user, loading } = useAuth();
  
  // Form coordinates
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageURL, setImageURL] = useState("");
  const [floor, setFloor] = useState("");
  const [capacity, setCapacity] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const availableAmenities = [
    "Wi-Fi",
    "Whiteboard",
    "Projector",
    "Power Outlets",
    "Quiet Zone",
    "Air Conditioning",
    "Comfortable Seating"
  ];

  useEffect(() => {
    document.title = "StudyNook – List Your Study Room";
    
    // Safety redirect if not logged in
    if (!loading && !user) {
      toast.error("Please log in first to list your own study room.");
      navigate("/login");
    }
  }, [user, loading]);

  const handleAmenityToggle = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(prev => prev.filter(item => item !== amenity));
    } else {
      setSelectedAmenities(prev => [...prev, amenity]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !description || !imageURL || !floor || !capacity || !hourlyRate) {
      toast.error("Please fill in all required setup details.");
      return;
    }

    if (Number(floor) < 1) {
      toast.error("Floor level must be a positive integer.");
      return;
    }

    if (Number(capacity) < 1) {
      toast.error("Seat capacity must be at least 1.");
      return;
    }

    if (Number(hourlyRate) < 0) {
      toast.error("Hourly rate cannot be negative.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiFetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          imageURL,
          floor: Number(floor),
          capacity: Number(capacity),
          hourlyRate: Number(hourlyRate),
          amenities: selectedAmenities
        })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Room added successfully");
        navigate("/my-listings");
      } else {
        toast.error(data.message || "Failed to create study room listing.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during study room addition.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-200" id="add-room-view">
      
      {/* Return button */}
      <button
        onClick={() => navigate("/my-listings")}
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-emerald-600 transition"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to My Listings</span>
      </button>

      {/* Page header */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-widest">Listing Workspace</p>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          List a Library Study Room
        </h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400">
          Make quiet corners or large group suites accessible to other students. Fill in the parameters, state hourly charges, select assets, and publish.
        </p>
      </div>

      {/* Main card box containing the form */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-sm">
        
        <form onSubmit={handleSubmit} className="space-y-6 text-sm">
          
          {/* Room Name */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <Building className="w-4 h-4 text-emerald-555" />
              <span>Study Room Name</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Turing Research Suite / Shakespeare Calm Zone"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <LayoutGrid className="w-4 h-4 text-emerald-555" />
              <span>Full Description</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Detail the tools available in the room, structural specifics, noise control specifications, mechanical keyboard constraints, etc. Try not to use Lorem Ipsum!"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500 font-normal leading-relaxed"
            />
          </div>

          {/* Visual Banner Photo URL */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
              <ImageIcon className="w-4 h-4 text-emerald-555" />
              <span>Room Image URL</span>
            </label>
            <input
              type="url"
              required
              placeholder="e.g. https://images.unsplash.com/photo-1517502884422-41eaaced0168"
              value={imageURL}
              onChange={(e) => setImageURL(e.target.value)}
              className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500"
            />
          </div>

          {/* Triple-Row Grid Parameter values: Floor, Capacity, Hourly Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <Layers className="w-4 h-4 text-emerald-555" />
                <span>Floor Level</span>
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 3"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <Users className="w-4 h-4 text-emerald-555" />
                <span>Seat Capacity</span>
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 6 students"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <DollarSign className="w-4 h-4 text-emerald-555" />
                <span>Hourly Rate ($)</span>
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="e.g. 15"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full p-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-200 dark:border-zinc-805 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

          </div>

          {/* Amenities checklist box */}
          <div className="space-y-2.5 pt-2">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wide font-mono">
              ⚡ Available Features & Amenities Selection
            </label>
            <p className="text-xs text-gray-400 dark:text-zinc-500">Toggle all study assists provided inside this private room space:</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              {availableAmenities.map(amenity => {
                const isChecked = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAmenityToggle(amenity)}
                    className={`p-3 rounded-xl border text-left font-bold transition flex items-center justify-between text-xs cursor-pointer ${
                      isChecked
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-gray-50 dark:bg-zinc-950 border-gray-150 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 hover:bg-gray-105 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <span>{amenity}</span>
                    {isChecked && <span className="text-[10px] font-bold">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTA publish action button */}
          <div className="pt-4 border-t border-gray-100 dark:border-zinc-850">
            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-100 dark:disabled:bg-zinc-800 disabled:text-gray-400 text-white font-bold rounded-2xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-5 h-5" />
              <span>{submitting ? "Publishing listing Workspace..." : "Publish Study Room Profile"}</span>
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
