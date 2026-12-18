import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { OTARoomCard } from "../card/OTARoomCard";

// Collapsible room type section used by the "OTA+PMS" (physical room) view.
export const OTARoomTypeGroup = ({
  roomType,
  isCollapsed = false,
  onToggle,
}) => {
  const rooms = roomType?.rooms || [];

  return (
    <div className="space-y-3">
      <div
        onClick={onToggle}
        className="flex items-center justify-between cursor-pointer select-none py-1.5 px-1 rounded-lg hover:bg-neutral-100/60 transition-colors"
      >
        <div>
          <h2 className="text-base sm:text-lg font-bold text-neutral-800">
            {roomType?.room_type_name}
          </h2>
          <p className="text-xs font-semibold text-emerald-600">
            Selected OTA: {roomType?.selected_count || 0} / Total:{" "}
            {roomType?.total_rooms || rooms.length}
          </p>
        </div>
        <button type="button" className="p-1 text-neutral-400">
          <HugeiconsIcon
            icon={isCollapsed ? ArrowDown01Icon : ArrowUp01Icon}
            size={20}
          />
        </button>
      </div>

      {!isCollapsed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <OTARoomCard
              key={room.physical_room_id || room.core_physical_room_id}
              room={room}
            />
          ))}
        </div>
      )}
    </div>
  );
};
