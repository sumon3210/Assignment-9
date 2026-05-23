import React from "react";
import { Room } from "../types";
import { Users, Layers, DollarSign, ArrowRight, ShieldCheck, Trash2 } from "lucide-react";
import { navigate } from "../lib/router";

export default function RoomCard({ room, onDelete }: { room: Room; onDelete?: () => void; key?: any }) {
  const truncatedDesc =
    room.description.length > 120
      ? room.description.substring(0, 117) + "..."
      : room.description;

  return (
    <div
      className="soft-card group border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:border-emerald-100 dark:hover:border-emerald-900/30 flex flex-col justify-between"
      id={`room-card-${room.id}`}
    >
      {/* Banner Picture */}
      <div className="relative h-48 sm:h-52 overflow-hidden bg-gray-150">
        <img
          src={room.imageURL}
          alt={room.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        {/* Cost tag */}
        <div className="absolute top-4 right-4 bg-gray-900/90 dark:bg-zinc-900/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center shadow-md">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-sm">{room.hourlyRate}</span>
          <span className="text-[10px] text-gray-300 font-normal">/hr</span>
        </div>

        {/* Floor Indicator tag */}
        <div className="absolute bottom-4 left-4 bg-emerald-600/90 backdrop-blur-md text-white px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm">
          <Layers className="w-3.5 h-3.5" />
          <span>Floor {room.floor}</span>
        </div>
      </div>

      {/* Details Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Room Name */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-200">
            {room.name}
          </h3>

          {/* Description */}
          <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
            {truncatedDesc}
          </p>
        </div>

        <div className="space-y-4 pt-1">
          {/* Metadata Specs: Seats and Floor */}
          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-zinc-400 font-medium">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-500" />
              <span>Max {room.capacity} Seats</span>
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-zinc-800" />
            <span className="text-gray-400 truncate max-w-[150px]" title={`Listed by ${room.ownerName}`}>
              By {room.ownerName.split(" ")[0]}
            </span>
          </div>

          {/* Amenities Chips row */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {room.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="px-2 py-0.5 text-[10px] sm:text-xs font-semibold rounded-full bg-gray-50 dark:bg-zinc-850 text-gray-600 dark:text-zinc-350 border border-gray-100 dark:border-zinc-800"
              >
                {amenity}
              </span>
            ))}
            {room.amenities.length > 3 && (
              <span className="px-2 py-0.5 text-[10px] sm:text-xs font-semibold rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-transparent">
                +{room.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* View Details Action */}
        <div className="pt-2">
          {onDelete ? (
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/rooms/${room.id}`)}
                className="flex-1 cursor-pointer py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition"
              >
                <span>Details</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="cursor-pointer p-2.5 bg-red-50 hover:bg-red-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 rounded-xl font-bold transition flex items-center justify-center border border-red-105/30 dark:border-red-900/10"
                title="Delete Listing"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate(`/rooms/${room.id}`)}
              className="w-full cursor-pointer py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition"
            >
              <span>View Room Details</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
